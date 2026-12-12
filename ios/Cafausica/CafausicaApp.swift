import SwiftUI
import UIKit
import WebKit
import UserNotifications
import AVFoundation
import AudioToolbox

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
        return true
    }

    // Con l'app aperta gli avvisi non servono: il timer è già sullo schermo.
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([])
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
        case "woff2": return "font/woff2"
        case "woff": return "font/woff"
        case "pdf": return "application/pdf"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}

final class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    private var webView: WKWebView!
    private var notificationGeneration = 0
    private var players: [AVAudioPlayer] = []
    private var audioReady = false
    private let webRoot = Bundle.main.resourceURL!.appendingPathComponent("web")

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = WebViewController.color(fromHex: "#E4E3E0")

        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(root: webRoot), forURLScheme: "cafausica")
        config.userContentController.add(self, name: "caf")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.javaScriptCanOpenWindowsAutomatically = true

        let wv = WKWebView(frame: .zero, configuration: config)
        wv.isOpaque = false
        wv.backgroundColor = .clear
        wv.scrollView.backgroundColor = .clear
        wv.navigationDelegate = self
        wv.uiDelegate = self
        wv.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(wv)
        NSLayoutConstraint.activate([
            wv.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            wv.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            wv.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            wv.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        webView = wv
        wv.load(URLRequest(url: URL(string: "cafausica://localhost/index.html")!))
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
        case "tone":
            let frequency = (body["f"] as? NSNumber)?.doubleValue ?? 880
            let milliseconds = (body["d"] as? NSNumber)?.doubleValue ?? 120
            playTone(frequency: frequency, milliseconds: milliseconds)
        case "notify":
            scheduleNotifications(body["list"] as? [[String: Any]] ?? [])
        case "cancel":
            cancelNotifications()
        case "theme":
            let hex = (body["bg"] as? String) ?? "#E4E3E0"
            let dark = (body["dark"] as? Bool) ?? false
            view.backgroundColor = WebViewController.color(fromHex: hex)
            view.window?.overrideUserInterfaceStyle = dark ? .dark : .light
        case "share":
            share(text: (body["text"] as? String) ?? "", file: body["file"] as? [String: Any])
        default:
            break
        }
    }

    // MARK: suoni del timer (si sentono anche con il silenzioso, senza fermare la musica)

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
                    let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)
                    let request = UNNotificationRequest(identifier: "caf-step-\(index)", content: content, trigger: trigger)
                    center.add(request)
                }
            }
        }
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
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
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
        // Spotify, YouTube, siti esterni: si aprono fuori dall'app.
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

    // Il manifesto aFA (PDF) si apre in una finestra con il pulsante per chiudere.
    private func showLocalDocument(_ url: URL) {
        let fileURL = webRoot.appendingPathComponent(String(url.path.dropFirst()))
        guard FileManager.default.fileExists(atPath: fileURL.path) else { return }
        let viewer = UIViewController()
        let reader = WKWebView(frame: .zero)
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
