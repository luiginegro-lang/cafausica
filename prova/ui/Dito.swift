import XCTest
final class Dito: XCTestCase {
    func testDito() {
        continueAfterFailure = true
        let app = XCUIApplication(bundleIdentifier: "it.lucafausu.cafausica")
        // nome, da x, a x, altezza, secondi di pressione prima di trascinare
        let g: [(String, CGFloat, CGFloat, CGFloat, Double)] = [("veloce", 0.72, 0.05, 0.45, 0.02), ("premuto 0.25", 0.72, 0.05, 0.45, 0.25), ("premuto 0.8", 0.72, 0.05, 0.45, 0.8), ("dal bordo sulla freccia", 0.95, 0.15, -1, 0.02), ("ambra premuto 0.25", 0.2, 0.92, 0.45, 0.25), ("dal bordo in alto", 0.95, 0.15, -2, 0.02), ("freccia", 0.95, 0.95, -1, 0), ("tocco", 0.4, 0.4, 0.36, 0)]
        func stato() -> String { let e = app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'SL='")).firstMatch; return e.waitForExistence(timeout: 15) ? e.label : "senza stato" }
        app.launch(); sleep(5); app.terminate()
        for giro in 0..<2 { for (n, a, b, y0, t) in g {
            app.launch(); sleep(5)
            let prima = stato()
            // la metà e la cima delle immagini le dice la pagina
            func num(_ k: String) -> CGFloat { CGFloat(Double(prima.components(separatedBy: k + "=").last?.components(separatedBy: " ").first ?? "") ?? 0.45) }
            let y = y0 == -1 ? num("META") : y0 == -2 ? num("CIMA") : y0
            let da = app.coordinate(withNormalizedOffset: CGVector(dx: a, dy: y))
            if n == "tocco" || n == "freccia" { da.tap() } else { da.press(forDuration: t, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: b, dy: y))) }
            usleep(1_500_000)
            let dopo = stato()
            let ok = n == "tocco" ? dopo.contains("vista=altra") : !dopo.contains("MX=0 ") && dopo.contains("vista=home")
            print("ESITO \(ok ? "ok" : "MALE") giro \(giro) \(n) | \(prima) | \(dopo)")
            app.terminate()
        } }
    }
}
