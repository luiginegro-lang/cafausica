import SwiftUI
import UIKit
import WebKit
import UserNotifications
import AVFoundation
import AudioToolbox
import PhotosUI
import Vision
import ActivityKit
import CoreLocation
import Speech

// The Cafausica Brew Guide — contenitore iOS.
// L'app web completa sta nella cartella "web" dentro l'app e funziona anche senza rete.

@main
struct CafausicaApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            WebContainer()
                .ignoresSafeArea()
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        // se l'app era stata chiusa durante un brew, il vecchio timer sulla schermata bloccata va tolto
        BrewLiveActivity.shared.endLeftovers()
        return true
    }

    // iPhone in verticale. iPad e iPhone Duo aperto (schermo grande) anche in orizzontale.
    func application(_ application: UIApplication,
                     supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask {
        if UIDevice.current.userInterfaceIdiom == .pad {
            return .all
        }
        let bounds = window?.windowScene?.screen.bounds ?? window?.bounds ?? .zero
        if min(bounds.width, bounds.height) >= 600 {
            return [.portrait, .landscapeLeft, .landscapeRight]
        }
        return .portrait
    }

    // Con l'app aperta gli avvisi non servono: il timer è già sullo schermo.
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        return []
    }
}

struct WebContainer: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> WebViewController {
        WebViewController()
    }

    func updateUIViewController(_ uiViewController: WebViewController, context: Context) {}
}

// Serve i file della cartella "web" all'indirizzo cafausica://localhost/
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    let root: URL

    init(root: URL) {
        self.root = root
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        var path = url.path
        if path.isEmpty || path == "/" {
            path = "/index.html"
        }
        let fileURL = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        let inside = fileURL.path.hasPrefix(root.standardizedFileURL.path)
        guard inside, let data = try? Data(contentsOf: fileURL) else {
            let notFound = HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!
            urlSchemeTask.didReceive(notFound)
            urlSchemeTask.didReceive(Data())
            urlSchemeTask.didFinish()
            return
        }
        let headers = [
            "Content-Type": BundleSchemeHandler.mimeType(fileURL.pathExtension),
            "Content-Length": String(data.count),
            "Cache-Control": "no-cache"
        ]
        let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    static func mimeType(_ ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "m4a": return "audio/mp4"
        case "mp3": return "audio/mpeg"
        case "woff2": return "font/woff2"
        case "woff": return "font/woff"
        case "pdf": return "application/pdf"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}

// Nelle finestre del manifesto e della privacy: i link esterni (email, siti) si aprono fuori.
@MainActor
final class ReaderNavigationDelegate: NSObject, WKNavigationDelegate {
    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            decisionHandler(.cancel)
            return
        }
        if scheme == "file" || scheme == "about" || scheme == "data" || scheme == "blob" {
            decisionHandler(.allow)
            return
        }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }
}

// Legge il testo di un'etichetta, sul telefono, senza internet.
func recognizeLabelText(cgImage: CGImage, orientation: CGImagePropertyOrientation) -> String {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    let wanted = ["it-IT", "en-US", "es-ES", "fr-FR", "de-DE", "pt-BR"]
    if let supported = try? request.supportedRecognitionLanguages() {
        let chosen = wanted.filter { supported.contains($0) }
        if !chosen.isEmpty {
            request.recognitionLanguages = chosen
        }
    }
    let handler = VNImageRequestHandler(cgImage: cgImage, orientation: orientation, options: [:])
    do {
        try handler.perform([request])
    } catch {
        return ""
    }
    let observations = request.results ?? []
    // dall'alto in basso, e da sinistra a destra sulla stessa riga
    let sorted = observations.sorted { a, b in
        let rowA = Int((1.0 - a.boundingBox.midY) * 40.0)
        let rowB = Int((1.0 - b.boundingBox.midY) * 40.0)
        if rowA != rowB {
            return rowA < rowB
        }
        return a.boundingBox.minX < b.boundingBox.minX
    }
    let lines = sorted.compactMap { $0.topCandidates(1).first?.string }
    return lines.joined(separator: "\n")
}

final class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate,
                               UIImagePickerControllerDelegate, UINavigationControllerDelegate, PHPickerViewControllerDelegate,
                               UIGestureRecognizerDelegate, CLLocationManagerDelegate {
    private var webView: WKWebView!
    private var notificationGeneration = 0
    private var players: [AVAudioPlayer] = []
    private var guardiaLarghezza: NSKeyValueObservation?
    private var audioReady = false
    private var scanLang = "it"
    private var scanOverlay: UIView?
    private var posizioneAttesa = false
    private lazy var posizione: CLLocationManager = {
        let manager = CLLocationManager()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        return manager
    }()
    private lazy var readerDelegate = ReaderNavigationDelegate()
    private let webRoot = Bundle.main.resourceURL!.appendingPathComponent("web")
    private var prefersEnglish: Bool {
        !(Locale.preferredLanguages.first ?? "it").lowercased().hasPrefix("it")
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        // colore del tema scelto l'ultima volta, così all'avvio non c'è un lampo di colore sbagliato
        let savedBackground = UserDefaults.standard.string(forKey: "cafThemeBackground") ?? "#E4E3E0"
        view.backgroundColor = WebViewController.color(fromHex: savedBackground)

        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(root: webRoot), forURLScheme: "cafausica")
        config.userContentController.add(self, name: "caf")
        // la lingua del telefono, per scegliere italiano o inglese al primo avvio
        let deviceLanguage = (Locale.preferredLanguages.first ?? "it")
            .replacingOccurrences(of: "\"", with: "")
            .replacingOccurrences(of: "\\", with: "")
        let languageScript = WKUserScript(source: "window.CAF_DEVICE_LANG=\"\(deviceLanguage)\";window.CAF_LUOGHI=1;",
                                          injectionTime: .atDocumentStart,
                                          forMainFrameOnly: true)
        config.userContentController.addUserScript(languageScript)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.javaScriptCanOpenWindowsAutomatically = true

        let wv = WKWebView(frame: .zero, configuration: config)
        wv.isOpaque = false
        wv.backgroundColor = .clear
        wv.scrollView.backgroundColor = .clear
        // tutto schermo, da bordo a bordo: ai margini dell'ora e della barra in basso pensa la pagina (viewport-fit=cover)
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.allowsLinkPreview = false
        wv.navigationDelegate = self
        wv.uiDelegate = self
        wv.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(wv)
        NSLayoutConstraint.activate([
            wv.topAnchor.constraint(equalTo: view.topAnchor),
            wv.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            wv.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            wv.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        webView = wv
        // pagina sempre alla scala 1: l'ingrandimento di WKWebView (pageZoom) con il viewport bloccato fa uscire la pagina dallo schermo.
        // La guardia ricontrolla a ogni cambio di misura: la pagina non può restare più larga dello schermo.
        wv.pageZoom = 1.0
        wv.scrollView.alwaysBounceHorizontal = false
        guardiaLarghezza = wv.scrollView.observe(\.contentSize) { [weak self] _, _ in
            DispatchQueue.main.async { self?.tieniPaginaNelloSchermo() }
        }
        wv.load(URLRequest(url: URL(string: "cafausica://localhost/index.html")!))

        // scorrendo dal bordo sinistro si torna indietro, come nelle altre app dell'iPhone
        let edgeSwipe = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(handleEdgeSwipe(_:)))
        edgeSwipe.edges = .left
        edgeSwipe.delegate = self
        view.addGestureRecognizer(edgeSwipe)
    }

    private func tieniPaginaNelloSchermo() {
        guard let wv = webView else { return }
        let sv = wv.scrollView
        guard sv.bounds.width > 0, sv.contentSize.width > sv.bounds.width + 1 else { return }
        if wv.pageZoom != 1.0 { wv.pageZoom = 1.0 }
        if sv.zoomScale > 1.001 { sv.setZoomScale(1.0, animated: false) }
        if sv.contentOffset.x != 0 { sv.setContentOffset(CGPoint(x: 0, y: sv.contentOffset.y), animated: false) }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        let savedDark = UserDefaults.standard.bool(forKey: "cafThemeDark")
        view.window?.overrideUserInterfaceStyle = savedDark ? .dark : .light
    }

    @objc private func handleEdgeSwipe(_ gesture: UIScreenEdgePanGestureRecognizer) {
        guard gesture.state == .ended else { return }
        let translation = gesture.translation(in: view)
        let velocity = gesture.velocity(in: view)
        if translation.x > 60 || velocity.x > 500 {
            webView.evaluateJavaScript("window.cafBack && window.cafBack();", completionHandler: nil)
        }
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
        return true
    }

    // MARK: messaggi dall'app web

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["t"] as? String else { return }
        switch type {
        case "awake":
            UIApplication.shared.isIdleTimerDisabled = (body["on"] as? Bool) ?? false
        case "haptic":
            AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
            if (body["k"] as? String) == "end" {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) {
                    AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
                }
            }
        case "sound":
            let name = (body["n"] as? String) ?? ""
            let volume = (body["v"] as? NSNumber)?.floatValue ?? 0.8
            if (body["stop"] as? Bool) == true {
                stopSounds()
            } else {
                playSound(named: name, volume: volume, quiet: (body["piano"] as? Bool) ?? false, loop: (body["loop"] as? Bool) ?? false)
            }
        case "tone":
            let frequency = (body["f"] as? NSNumber)?.doubleValue ?? 880
            let milliseconds = (body["d"] as? NSNumber)?.doubleValue ?? 120
            playTone(frequency: frequency, milliseconds: milliseconds)
        case "notify":
            let list = body["list"] as? [[String: Any]] ?? []
            scheduleNotifications(list)
            updateLiveActivity(body["live"] as? [String: Any], list: list)
        case "cancel":
            cancelNotifications()
            BrewLiveActivity.shared.endSoon()
        case "liveDone":
            BrewLiveActivity.shared.finish()
        case "theme":
            let hex = (body["bg"] as? String) ?? "#E4E3E0"
            let dark = (body["dark"] as? Bool) ?? false
            view.backgroundColor = WebViewController.color(fromHex: hex)
            view.window?.overrideUserInterfaceStyle = dark ? .dark : .light
            UserDefaults.standard.set(hex, forKey: "cafThemeBackground")
            UserDefaults.standard.set(dark, forKey: "cafThemeDark")
        case "fascia":
            // schermate a tutto schermo (Contemplare, tavole dell'ingresso): anche le fasce sopra e sotto prendono il loro colore.
            // Non si salva: il colore del tema resta quello scelto.
            let hex = (body["bg"] as? String) ?? "#E4E3E0"
            let dark = (body["dark"] as? Bool) ?? false
            UIView.animate(withDuration: 0.25) { self.view.backgroundColor = WebViewController.color(fromHex: hex) }
            view.window?.overrideUserInterfaceStyle = dark ? .dark : .light
        case "share":
            share(text: (body["text"] as? String) ?? "", file: body["file"] as? [String: Any])
        case "where":
            leggiPosizione(chiedi: (body["ask"] as? Bool) ?? false)
        case "earInfo":
            let lingua = (body["lang"] as? String) ?? "it"
            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                let puo = Orecchio.puo(lingua: lingua)
                DispatchQueue.main.async { self?.diVoce("cafVoceStato", puo ? "puo" : "no") }
            }
        case "ear":
            if (body["on"] as? Bool) == true {
                orecchio.onComando = { [weak self] c in self?.diVoce("cafVoce", c) }
                orecchio.onStato = { [weak self] s in
                    if s == "si" { self?.audioReady = true }
                    self?.diVoce("cafVoceStato", s)
                }
                orecchio.accendi(lingua: (body["lang"] as? String) ?? "it",
                                 fermo: body["stop"] as? [String] ?? [],
                                 vai: body["go"] as? [String] ?? [])
            } else {
                orecchio.spegni()
            }
        case "scanLabel":
            startLabelScan(lang: (body["lang"] as? String) ?? "it")
        default:
            break
        }
    }

    // MARK: la voce
    private lazy var orecchio = Orecchio()

    private func diVoce(_ funzione: String, _ valore: String) {
        webView.evaluateJavaScript("window.\(funzione) && window.\(funzione)('\(valore)');", completionHandler: nil)
    }

    // MARK: i luoghi
    // Una sola lettura della posizione, con l'app aperta, e solo se chi usa l'app ha acceso i luoghi.
    // Il confronto con i luoghi avviene nella pagina, sul telefono: qui non si salva e non si invia nulla.

    private func leggiPosizione(chiedi: Bool) {
        switch posizione.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways:
            posizioneAttesa = true
            posizione.requestLocation()
        case .notDetermined:
            if chiedi {
                posizioneAttesa = true
                posizione.requestWhenInUseAuthorization()
            } else {
                mandaPosizione("{code:1}")
            }
        default:
            mandaPosizione("{code:1}")
        }
    }

    private func mandaPosizione(_ risposta: String) {
        posizioneAttesa = false
        webView.evaluateJavaScript("window.cafDove && window.cafDove(\(risposta));", completionHandler: nil)
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        guard posizioneAttesa else { return }
        switch manager.authorizationStatus {
        case .notDetermined:
            break
        case .authorizedWhenInUse, .authorizedAlways:
            manager.requestLocation()
        default:
            mandaPosizione("{code:1}")
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard posizioneAttesa, let ultima = locations.last else { return }
        let c = ultima.coordinate
        mandaPosizione("{latitude:\(c.latitude),longitude:\(c.longitude),accuracy:\(max(0, ultima.horizontalAccuracy))}")
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        guard posizioneAttesa else { return }
        mandaPosizione("{code:2}")
    }

    // MARK: fotografa l'etichetta

    private func startLabelScan(lang: String) {
        scanLang = lang
        let en = lang == "en"
        let sheet = UIAlertController(title: en ? "Coffee label" : "Etichetta del caffè",
                                      message: nil,
                                      preferredStyle: .actionSheet)
        if UIImagePickerController.isSourceTypeAvailable(.camera) {
            sheet.addAction(UIAlertAction(title: en ? "Take a photo" : "Scatta una foto", style: .default) { _ in
                self.openCamera()
            })
        }
        sheet.addAction(UIAlertAction(title: en ? "Choose from photos" : "Scegli dalle foto", style: .default) { _ in
            self.openPhotoLibrary()
        })
        sheet.addAction(UIAlertAction(title: en ? "Cancel" : "Annulla", style: .cancel))
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 0, height: 0)
        present(sheet, animated: true)
    }

    private func openCamera() {
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized:
            presentCamera()
        case .notDetermined:
            AVCaptureDevice.requestAccess(for: .video) { granted in
                DispatchQueue.main.async {
                    if granted {
                        self.presentCamera()
                    }
                }
            }
        default:
            showCameraDenied()
        }
    }

    private func presentCamera() {
        let picker = UIImagePickerController()
        picker.sourceType = .camera
        picker.delegate = self
        present(picker, animated: true)
    }

    private func showCameraDenied() {
        let en = scanLang == "en"
        let alert = UIAlertController(
            title: en ? "Camera not allowed" : "Fotocamera non consentita",
            message: en ? "To photograph the label, allow camera access for Cafausica in Settings."
                        : "Per fotografare l'etichetta consenti l'uso della fotocamera a Cafausica nelle Impostazioni.",
            preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: en ? "Settings" : "Impostazioni", style: .default) { _ in
            if let url = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(url)
            }
        })
        alert.addAction(UIAlertAction(title: en ? "Cancel" : "Annulla", style: .cancel))
        present(alert, animated: true)
    }

    private func openPhotoLibrary() {
        var configuration = PHPickerConfiguration()
        configuration.filter = .images
        configuration.selectionLimit = 1
        let picker = PHPickerViewController(configuration: configuration)
        picker.delegate = self
        present(picker, animated: true)
    }

    func imagePickerController(_ picker: UIImagePickerController,
                               didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) {
        let image = info[.originalImage] as? UIImage
        picker.dismiss(animated: true)
        if let image = image {
            showScanning(true)
            readLabel(image)
        }
    }

    func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
        picker.dismiss(animated: true)
    }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let provider = results.first?.itemProvider, provider.canLoadObject(ofClass: UIImage.self) else { return }
        showScanning(true)
        _ = provider.loadObject(ofClass: UIImage.self) { object, _ in
            DispatchQueue.main.async {
                if let image = object as? UIImage {
                    self.readLabel(image)
                } else {
                    self.showScanning(false)
                    self.sendScanResult("")
                }
            }
        }
    }

    private func readLabel(_ image: UIImage) {
        var cgImage = image.cgImage
        var orientation = WebViewController.imageOrientation(image.imageOrientation)
        if cgImage == nil {
            let renderer = UIGraphicsImageRenderer(size: image.size)
            cgImage = renderer.image { _ in image.draw(at: .zero) }.cgImage
            orientation = .up
        }
        guard let finalImage = cgImage else {
            showScanning(false)
            sendScanResult("")
            return
        }
        let finalOrientation = orientation
        DispatchQueue.global(qos: .userInitiated).async {
            let text = recognizeLabelText(cgImage: finalImage, orientation: finalOrientation)
            DispatchQueue.main.async {
                self.showScanning(false)
                self.sendScanResult(text)
            }
        }
    }

    private func sendScanResult(_ text: String) {
        guard let data = try? JSONSerialization.data(withJSONObject: [text]),
              let json = String(data: data, encoding: .utf8) else { return }
        webView.evaluateJavaScript("window.cafScanResult && window.cafScanResult(\(json)[0]);", completionHandler: nil)
    }

    private func showScanning(_ on: Bool) {
        scanOverlay?.removeFromSuperview()
        scanOverlay = nil
        guard on else { return }
        let overlay = UIView(frame: view.bounds)
        overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        overlay.backgroundColor = UIColor.black.withAlphaComponent(0.35)
        let box = UIView()
        box.backgroundColor = .systemBackground
        box.layer.cornerRadius = 14
        box.translatesAutoresizingMaskIntoConstraints = false
        let spinner = UIActivityIndicatorView(style: .large)
        spinner.translatesAutoresizingMaskIntoConstraints = false
        spinner.startAnimating()
        let label = UILabel()
        label.text = scanLang == "en" ? "Reading the label…" : "Leggo l'etichetta…"
        label.font = .preferredFont(forTextStyle: .headline)
        label.textAlignment = .center
        label.translatesAutoresizingMaskIntoConstraints = false
        box.addSubview(spinner)
        box.addSubview(label)
        overlay.addSubview(box)
        view.addSubview(overlay)
        NSLayoutConstraint.activate([
            box.centerXAnchor.constraint(equalTo: overlay.centerXAnchor),
            box.centerYAnchor.constraint(equalTo: overlay.centerYAnchor),
            spinner.topAnchor.constraint(equalTo: box.topAnchor, constant: 22),
            spinner.centerXAnchor.constraint(equalTo: box.centerXAnchor),
            label.topAnchor.constraint(equalTo: spinner.bottomAnchor, constant: 12),
            label.leadingAnchor.constraint(equalTo: box.leadingAnchor, constant: 24),
            label.trailingAnchor.constraint(equalTo: box.trailingAnchor, constant: -24),
            label.bottomAnchor.constraint(equalTo: box.bottomAnchor, constant: -20)
        ])
        scanOverlay = overlay
    }

    static func imageOrientation(_ orientation: UIImage.Orientation) -> CGImagePropertyOrientation {
        switch orientation {
        case .up: return .up
        case .down: return .down
        case .left: return .left
        case .right: return .right
        case .upMirrored: return .upMirrored
        case .downMirrored: return .downMirrored
        case .leftMirrored: return .leftMirrored
        case .rightMirrored: return .rightMirrored
        @unknown default: return .up
        }
    }

    // MARK: suoni del timer (si sentono anche con il silenzioso, senza fermare la musica)

    // I suoni registrati dell'app (legni, gong, gong lungo di Contemplare), presi dalla cartella web/suoni.
    // quiet: il gong dei luoghi, che tace quando il telefono è in silenzioso.
    // loop: la pioggia e il vento di Caffè buio, che girano finché non si fermano.
    private func playSound(named name: String, volume: Float, quiet: Bool = false, loop: Bool = false) {
        guard !name.isEmpty, name.range(of: "^[A-Za-z0-9_-]+$", options: .regularExpression) != nil else { return }
        if quiet {
            try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default, options: [.mixWithOthers])
            try? AVAudioSession.sharedInstance().setActive(true)
            audioReady = false
        } else if !audioReady {
            try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try? AVAudioSession.sharedInstance().setActive(true)
            audioReady = true
        }
        let url = webRoot.appendingPathComponent("suoni/\(name).m4a")
        guard let player = try? AVAudioPlayer(contentsOf: url) else { return }
        player.volume = max(0, min(1, volume))
        if loop { player.numberOfLoops = -1 }
        players.removeAll { !$0.isPlaying }
        players.append(player)
        player.play()
    }

    private func stopSounds() {
        let playing = players.filter { $0.isPlaying }
        playing.forEach { $0.setVolume(0, fadeDuration: 0.5) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
            playing.forEach { $0.stop() }
        }
    }

    private func playTone(frequency: Double, milliseconds: Double) {
        if !audioReady {
            try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try? AVAudioSession.sharedInstance().setActive(true)
            audioReady = true
        }
        let data = WebViewController.toneWAV(frequency: frequency, milliseconds: milliseconds)
        guard let player = try? AVAudioPlayer(data: data) else { return }
        player.volume = 0.8
        players.removeAll { !$0.isPlaying }
        players.append(player)
        player.play()
    }

    static func toneWAV(frequency: Double, milliseconds: Double) -> Data {
        let sampleRate = 44100
        let count = max(1, Int(Double(sampleRate) * milliseconds / 1000.0))
        let fade = min(count / 4, sampleRate / 100)
        var pcm = Data(capacity: count * 2)
        for i in 0..<count {
            var amplitude = 0.6
            if fade > 0 {
                if i < fade { amplitude *= Double(i) / Double(fade) }
                if i > count - fade { amplitude *= Double(count - i) / Double(fade) }
            }
            let sample = sin(2.0 * Double.pi * frequency * Double(i) / Double(sampleRate)) * amplitude * 32767.0
            let value = Int16(sample)
            withUnsafeBytes(of: value.littleEndian) { pcm.append(contentsOf: $0) }
        }
        var header = Data()
        func append32(_ v: UInt32) { withUnsafeBytes(of: v.littleEndian) { header.append(contentsOf: $0) } }
        func append16(_ v: UInt16) { withUnsafeBytes(of: v.littleEndian) { header.append(contentsOf: $0) } }
        header.append(contentsOf: Array("RIFF".utf8))
        append32(UInt32(36 + pcm.count))
        header.append(contentsOf: Array("WAVE".utf8))
        header.append(contentsOf: Array("fmt ".utf8))
        append32(16)
        append16(1)
        append16(1)
        append32(UInt32(sampleRate))
        append32(UInt32(sampleRate * 2))
        append16(2)
        append16(16)
        header.append(contentsOf: Array("data".utf8))
        append32(UInt32(pcm.count))
        return header + pcm
    }

    // MARK: avvisi a fine passo, anche con il telefono bloccato

    private func cancelNotifications() {
        notificationGeneration += 1
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
    }

    private func scheduleNotifications(_ list: [[String: Any]]) {
        cancelNotifications()
        guard !list.isEmpty else { return }
        let generation = notificationGeneration
        let center = UNUserNotificationCenter.current()
        center.requestAuthorization(options: [.alert, .sound]) { granted, _ in
            DispatchQueue.main.async {
                guard granted, generation == self.notificationGeneration else { return }
                let now = Date().timeIntervalSince1970
                for (index, item) in list.enumerated() {
                    guard let at = (item["at"] as? NSNumber)?.doubleValue else { continue }
                    let delay = at / 1000.0 - now
                    if delay < 1 { continue }
                    let content = UNMutableNotificationContent()
                    content.title = (item["title"] as? String) ?? "Cafausica"
                    content.body = (item["body"] as? String) ?? ""
                    content.sound = .default
                    // «Urgente»: arriva e vibra anche con Non disturbare o Sonno attivi (se l'utente lo consente)
                    content.interruptionLevel = .timeSensitive
                    let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)
                    let request = UNNotificationRequest(identifier: "caf-step-\(index)", content: content, trigger: trigger)
                    center.add(request)
                }
            }
        }
    }

    // MARK: timer sulla schermata bloccata, nella Dynamic Island e in StandBy

    private func updateLiveActivity(_ live: [String: Any]?, list: [[String: Any]]) {
        guard let live = live,
              let name = live["name"] as? String,
              let firstAt = (list.first?["at"] as? NSNumber)?.doubleValue,
              let lastAt = (list.last?["at"] as? NSNumber)?.doubleValue,
              let s0 = (live["s0"] as? NSNumber)?.doubleValue,
              let t0 = (live["t0"] as? NSNumber)?.doubleValue else {
            BrewLiveActivity.shared.endSoon()
            return
        }
        let stepEnd = Date(timeIntervalSince1970: firstAt / 1000.0)
        let stepStart = min(Date(timeIntervalSince1970: s0 / 1000.0), stepEnd)
        let brewEnd = max(Date(timeIntervalSince1970: lastAt / 1000.0), stepEnd)
        let brewStart = min(Date(timeIntervalSince1970: t0 / 1000.0), stepStart)
        let state = BrewActivityAttributes.ContentState(
            stepText: (live["step"] as? String) ?? "",
            nextText: (live["next"] as? String) ?? "",
            stepIndex: (live["i"] as? NSNumber)?.intValue ?? 0,
            stepCount: (live["n"] as? NSNumber)?.intValue ?? 1,
            stepStart: stepStart,
            stepEnd: stepEnd,
            brewStart: brewStart,
            brewEnd: brewEnd,
            finished: false)
        BrewLiveActivity.shared.show(recipe: name, english: (live["en"] as? Bool) ?? false, state: state)
    }

    // MARK: condivisione (immagine del sorso, backup)

    private func share(text: String, file: [String: Any]?) {
        var items: [Any] = []
        if let file = file,
           let dataURL = file["data"] as? String,
           let comma = dataURL.firstIndex(of: ","),
           let data = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...])) {
            let mime = (file["type"] as? String) ?? ""
            if mime.hasPrefix("image/"), let image = UIImage(data: data) {
                items.append(image)
            } else {
                let name = ((file["name"] as? String) ?? "cafausica.json").replacingOccurrences(of: "/", with: "-")
                let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(name)
                if (try? data.write(to: tempURL)) != nil {
                    items.append(tempURL)
                }
            }
        }
        if !text.isEmpty {
            items.append(text)
        }
        guard !items.isEmpty else { return }
        let activity = UIActivityViewController(activityItems: items, applicationActivities: nil)
        activity.popoverPresentationController?.sourceView = view
        activity.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 0, height: 0)
        present(activity, animated: true)
    }

    // MARK: link

    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, let scheme = url.scheme?.lowercased() else {
            decisionHandler(.cancel)
            return
        }
        if scheme == "cafausica" || scheme == "about" || scheme == "blob" || scheme == "data" {
            decisionHandler(.allow)
            return
        }
        guard let target = navigationAction.targetFrame else {
            // Link "in una nuova finestra": li gestisce createWebViewWith.
            decisionHandler(.allow)
            return
        }
        if !target.isMainFrame {
            decisionHandler(.allow)
            return
        }
        // Spotify, YouTube, siti esterni, email: si aprono fuori dall'app.
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView,
                 createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction,
                 windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            if url.scheme?.lowercased() == "cafausica" {
                showLocalDocument(url)
            } else {
                UIApplication.shared.open(url)
            }
        }
        return nil
    }

    // MARK: finestre di avviso della pagina (alert, conferma, richiesta di testo)

    func webView(_ webView: WKWebView,
                 runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping @MainActor @Sendable () -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView,
                 runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping @MainActor @Sendable (Bool) -> Void) {
        let en = prefersEnglish
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: en ? "Cancel" : "Annulla", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView,
                 runJavaScriptTextInputPanelWithPrompt prompt: String,
                 defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping @MainActor @Sendable (String?) -> Void) {
        let en = prefersEnglish
        let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        alert.addTextField { field in
            field.text = defaultText
        }
        alert.addAction(UIAlertAction(title: en ? "Cancel" : "Annulla", style: .cancel) { _ in completionHandler(nil) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { [weak alert] _ in
            completionHandler(alert?.textFields?.first?.text)
        })
        present(alert, animated: true)
    }

    // Il manifesto aFA (PDF) e la privacy si aprono in una finestra con il pulsante per chiudere.
    private func showLocalDocument(_ url: URL) {
        let fileURL = webRoot.appendingPathComponent(String(url.path.dropFirst()))
        guard FileManager.default.fileExists(atPath: fileURL.path) else { return }
        let viewer = UIViewController()
        let reader = WKWebView(frame: .zero)
        reader.navigationDelegate = readerDelegate
        reader.allowsLinkPreview = false
        viewer.view = reader
        reader.loadFileURL(fileURL, allowingReadAccessTo: webRoot)
        let navigation = UINavigationController(rootViewController: viewer)
        viewer.navigationItem.rightBarButtonItem = UIBarButtonItem(
            systemItem: .close,
            primaryAction: UIAction { [weak navigation] _ in
                navigation?.dismiss(animated: true)
            }
        )
        present(navigation, animated: true)
    }

    // Se il sistema chiude la parte web per liberare memoria, la ricarica.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }

    static func color(fromHex hex: String) -> UIColor {
        var value = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        if value.hasPrefix("#") {
            value.removeFirst()
        }
        if value.count == 3 {
            value = value.map { "\($0)\($0)" }.joined()
        }
        guard value.count >= 6, let number = UInt64(value.prefix(6), radix: 16) else {
            return .systemBackground
        }
        return UIColor(red: CGFloat((number >> 16) & 0xFF) / 255.0,
                       green: CGFloat((number >> 8) & 0xFF) / 255.0,
                       blue: CGFloat(number & 0xFF) / 255.0,
                       alpha: 1.0)
    }
}

// Il timer del brew fuori dall'app. Parte con il brew, si aggiorna a ogni passo,
// sparisce in pausa o uscendo dal brew; a fine brew resta due minuti con «Brew pronto».
final class BrewLiveActivity {
    static let shared = BrewLiveActivity()
    private var current: Activity<BrewActivityAttributes>?
    private var pendingEnd: DispatchWorkItem?

    func endLeftovers() {
        for activity in Activity<BrewActivityAttributes>.activities {
            Task { await activity.end(nil, dismissalPolicy: .immediate) }
        }
        current = nil
    }

    func show(recipe: String, english: Bool, state: BrewActivityAttributes.ContentState) {
        pendingEnd?.cancel()
        pendingEnd = nil
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        let content = ActivityContent(state: state, staleDate: state.brewEnd.addingTimeInterval(60))
        if let activity = current, activity.activityState == .active, activity.attributes.recipeName == recipe {
            Task { await activity.update(content) }
            return
        }
        if let old = current {
            Task { await old.end(nil, dismissalPolicy: .immediate) }
            current = nil
        }
        let attributes = BrewActivityAttributes(recipeName: recipe, english: english)
        current = try? Activity<BrewActivityAttributes>.request(attributes: attributes, content: content, pushType: nil)
    }

    func finish() {
        pendingEnd?.cancel()
        pendingEnd = nil
        guard let activity = current else { return }
        current = nil
        var state = activity.content.state
        state.finished = true
        let content = ActivityContent(state: state, staleDate: nil)
        Task { await activity.end(content, dismissalPolicy: .after(Date().addingTimeInterval(120))) }
    }

    func endSoon() {
        pendingEnd?.cancel()
        guard current != nil else { return }
        let work = DispatchWorkItem { [weak self] in
            guard let self = self, let activity = self.current else { return }
            self.current = nil
            Task { await activity.end(nil, dismissalPolicy: .immediate) }
        }
        pendingEnd = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5, execute: work)
    }
}

// MARK: - la voce nel timer
// Due comandi soltanto: fermare e ripartire. Il riconoscimento avviene sul telefono (requiresOnDeviceRecognition):
// nessun audio viene registrato, salvato o inviato. È acceso solo durante una preparazione, se chi usa l'app lo ha chiesto.

final class Orecchio: NSObject {
    var onComando: ((String) -> Void)?
    var onStato: ((String) -> Void)?

    // l'audio arriva su un filo suo: la richiesta in corso sta dietro un lucchetto
    private final class Ponte {
        private let lucchetto = NSLock()
        private var richiesta: SFSpeechAudioBufferRecognitionRequest?
        func metti(_ nuova: SFSpeechAudioBufferRecognitionRequest?) {
            lucchetto.lock(); let vecchia = richiesta; richiesta = nuova; lucchetto.unlock()
            vecchia?.endAudio()
        }
        func aggiungi(_ buffer: AVAudioPCMBuffer) {
            lucchetto.lock(); richiesta?.append(buffer); lucchetto.unlock()
        }
    }

    private let ponte = Ponte()
    private var motore: AVAudioEngine?
    private var riconoscitore: SFSpeechRecognizer?
    private var compito: SFSpeechRecognitionTask?
    private var fermo: [String] = []
    private var vai: [String] = []
    private(set) var attivo = false
    private var richiesto = 0   // chi esce dal timer mentre il telefono chiede il permesso non deve ritrovarsi il microfono acceso
    private var giro = 0
    private var iniziato = Date()
    private var inciampi = 0
    private var ultimoTesto = ""
    private var attesa: DispatchWorkItem?
    private var ricambio: DispatchWorkItem?

    override init() {
        super.init()
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(interruzione(_:)), name: AVAudioSession.interruptionNotification, object: nil)
        nc.addObserver(self, selector: #selector(cambioAudio(_:)), name: .AVAudioEngineConfigurationChange, object: nil)
        nc.addObserver(self, selector: #selector(sfondo), name: UIApplication.didEnterBackgroundNotification, object: nil)
        nc.addObserver(self, selector: #selector(ritorno), name: UIApplication.willEnterForegroundNotification, object: nil)
    }

    static func locale(per lingua: String) -> Locale {
        switch lingua {
        case "it": return Locale(identifier: "it-IT")
        case "zh":
            let paese = Locale.current.region?.identifier ?? "TW"
            return Locale(identifier: (paese == "HK" || paese == "MO") ? "zh-HK" : "zh-TW")
        default: return Locale(identifier: "en-US")
        }
    }

    static func puo(lingua: String) -> Bool {
        // il microfono si vede sempre: se al telefono manca ancora la lingua, lo si dice quando lo si tocca
        SFSpeechRecognizer(locale: locale(per: lingua)) != nil
    }

    // Vale solo una frase cortissima fatta del comando e al più di qualche parola d'accompagnamento:
    // «ok vai» e «ferma il timer» comandano, «vai a prendere» no.
    private static let contorno: Set<String> = ["ok", "okay", "e", "si", "dai", "ora", "adesso", "il", "timer", "yes", "now", "and", "the", "please"]
    private static let contornoCinese = CharacterSet(charactersIn: "請请好了吧啊計计時时器")

    static func comando(in testo: String, fermo: [String], vai: [String]) -> String? {
        func pulisci(_ s: String) -> String {
            s.folding(options: [.caseInsensitive, .diacriticInsensitive, .widthInsensitive], locale: nil).lowercased()
        }
        let f = fermo.map(pulisci)
        let v = vai.map(pulisci)
        let ideogrammi = testo.unicodeScalars.contains { (0x3400...0x9FFF).contains($0.value) }
        if ideogrammi {
            var resto = testo.components(separatedBy: CharacterSet.alphanumerics.inverted).joined()
            var trovato: String?
            for c in fermo.sorted(by: { $0.count > $1.count }) where resto.contains(c) {
                resto = resto.replacingOccurrences(of: c, with: "")
                trovato = "stop"
            }
            for c in vai where resto.contains(c) {
                resto = resto.replacingOccurrences(of: c, with: "")
                trovato = "vai"
            }
            resto = resto.components(separatedBy: contornoCinese).joined()
            return resto.isEmpty ? trovato : nil
        }
        let parole = pulisci(testo).components(separatedBy: CharacterSet.alphanumerics.inverted).filter { !$0.isEmpty }
        guard !parole.isEmpty, parole.count <= 3 else { return nil }
        guard parole.allSatisfy({ f.contains($0) || v.contains($0) || contorno.contains($0) }) else { return nil }
        for parola in parole.reversed() {
            if f.contains(parola) { return "stop" }
            if v.contains(parola) { return "vai" }
        }
        return nil
    }

    func accendi(lingua: String, fermo: [String], vai: [String]) {
        self.fermo = fermo
        self.vai = vai
        richiesto += 1
        let mia = richiesto
        guard let r = SFSpeechRecognizer(locale: Orecchio.locale(per: lingua)), r.supportsOnDeviceRecognition else {
            onStato?("dettatura")
            return
        }
        SFSpeechRecognizer.requestAuthorization { stato in
            DispatchQueue.main.async {
                guard mia == self.richiesto else { return }
                guard stato == .authorized else { self.onStato?("permesso"); return }
                AVAudioSession.sharedInstance().requestRecordPermission { concesso in
                    DispatchQueue.main.async {
                        guard mia == self.richiesto else { return }
                        guard concesso else { self.onStato?("permesso"); return }
                        self.riconoscitore = r
                        self.attivo = true
                        self.inciampi = 0
                        if self.avviaMotore() {
                            self.ascolta()
                            self.onStato?("si")
                        } else {
                            self.spegni()
                            self.onStato?("audio")
                        }
                    }
                }
            }
        }
    }

    func spegni() {
        richiesto += 1
        guard attivo || motore != nil else { return }
        attivo = false
        riposa()
        // il microfono si chiude davvero: sparisce il puntino arancione, i suoni del timer tornano come prima
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
    }

    private func riposa() {
        giro += 1
        attesa?.cancel(); attesa = nil; ricambio?.cancel()
        compito?.cancel(); compito = nil
        ponte.metti(nil)
        if let m = motore {
            m.inputNode.removeTap(onBus: 0)
            m.stop()
        }
        motore = nil
    }

    private func avviaMotore() -> Bool {
        let sessione = AVAudioSession.sharedInstance()
        do {
            try sessione.setCategory(.playAndRecord, mode: .default, options: [.mixWithOthers, .defaultToSpeaker, .allowBluetoothA2DP])
            try sessione.setActive(true)
        } catch { return false }
        let m = AVAudioEngine()
        let ingresso = m.inputNode
        let formato = ingresso.outputFormat(forBus: 0)
        guard formato.sampleRate > 0, formato.channelCount > 0 else { return false }
        let ponte = self.ponte
        ingresso.installTap(onBus: 0, bufferSize: 1024, format: formato) { buffer, _ in ponte.aggiungi(buffer) }
        m.prepare()
        do { try m.start() } catch {
            ingresso.removeTap(onBus: 0)
            return false
        }
        motore = m
        return true
    }

    // un ascolto alla volta: si ricomincia dopo ogni frase, dopo ogni comando e comunque ogni 50 secondi
    private func ascolta() {
        guard attivo, let r = riconoscitore else { return }
        giro += 1
        let mio = giro
        attesa?.cancel(); attesa = nil; ricambio?.cancel()
        ultimoTesto = ""
        iniziato = Date()
        let richiesta = SFSpeechAudioBufferRecognitionRequest()
        richiesta.shouldReportPartialResults = true
        richiesta.requiresOnDeviceRecognition = true
        richiesta.taskHint = .confirmation
        richiesta.contextualStrings = fermo + vai
        richiesta.addsPunctuation = false
        compito?.cancel()
        ponte.metti(richiesta)
        compito = r.recognitionTask(with: richiesta) { [weak self] esito, errore in
            DispatchQueue.main.async {
                guard let self = self, self.attivo, mio == self.giro else { return }
                if let testo = esito?.bestTranscription.formattedString, !testo.isEmpty {
                    self.inciampi = 0
                    self.sentito(testo)
                    if esito?.isFinal == true, self.attesa == nil { self.ascolta() }
                }
                if errore != nil { self.inciampo() }
            }
        }
        let cambio = DispatchWorkItem { [weak self] in self?.ascolta() }
        ricambio = cambio
        DispatchQueue.main.asyncAfter(deadline: .now() + 50, execute: cambio)
    }

    private func sentito(_ testo: String) {
        guard testo != ultimoTesto else { return }
        ultimoTesto = testo
        attesa?.cancel()
        let comando = Orecchio.comando(in: testo, fermo: fermo, vai: vai)
        // si aspetta un attimo: «vai» da solo comanda, «vai a prendere le tazze» no
        let lavoro = DispatchWorkItem { [weak self] in
            guard let self = self, self.attivo else { return }
            self.attesa = nil
            if let c = comando { self.onComando?(c) }
            self.ascolta()
        }
        attesa = lavoro
        DispatchQueue.main.asyncAfter(deadline: .now() + (comando == nil ? 1.4 : 0.4), execute: lavoro)
    }

    private func inciampo() {
        // il silenzio chiude l'ascolto con un errore: è normale. Troppi errori immediati di fila: manca la lingua sul telefono.
        inciampi = Date().timeIntervalSince(iniziato) < 1 ? inciampi + 1 : 0
        if inciampi >= 6 {
            spegni()
            onStato?("dettatura")
            return
        }
        giro += 1
        let mio = giro
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { [weak self] in
            guard let self = self, self.attivo, mio == self.giro else { return }
            self.ascolta()
        }
    }

    private func riparti() {
        guard attivo else { return }
        riposa()
        if avviaMotore() { ascolta() } else { spegni(); onStato?("audio") }
    }

    @objc private func interruzione(_ n: Notification) {
        guard let v = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              let tipo = AVAudioSession.InterruptionType(rawValue: v) else { return }
        DispatchQueue.main.async {
            guard self.attivo else { return }
            if tipo == .began { self.riposa() } else { self.riparti() }
        }
    }

    @objc private func cambioAudio(_ n: Notification) {
        guard let m = n.object as? AVAudioEngine else { return }
        DispatchQueue.main.async {
            guard self.attivo, m === self.motore else { return }
            self.riparti()
        }
    }

    @objc private func sfondo() { if attivo { riposa() } }
    @objc private func ritorno() { if attivo { riparti() } }
}
