import XCTest
final class Dito: XCTestCase {
    func testDito() {
        continueAfterFailure = true
        let app = XCUIApplication(bundleIdentifier: "it.lucafausu.cafausica")
        // nome, da x, a x, altezza, secondi di pressione prima di trascinare
        let g: [(String, CGFloat, CGFloat, CGFloat, Double)] = [("veloce", 0.88, 0.12, 0.45, 0.02), ("premuto 0.25", 0.88, 0.12, 0.45, 0.25), ("premuto 0.8", 0.88, 0.12, 0.45, 0.8), ("premuto 1.5", 0.7, 0.05, 0.36, 1.5), ("ambra premuto 0.25", 0.2, 0.92, 0.45, 0.25), ("tocco", 0.5, 0.5, 0.36, 0)]
        func stato() -> String { let e = app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'SL='")).firstMatch; return e.waitForExistence(timeout: 15) ? e.label : "senza stato" }
        app.launch(); sleep(5); app.terminate()
        for giro in 0..<3 { for (n, a, b, y, t) in g {
            app.launch(); sleep(5)
            let prima = stato()
            let da = app.coordinate(withNormalizedOffset: CGVector(dx: a, dy: y))
            if n == "tocco" { da.tap() } else { da.press(forDuration: t, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: b, dy: y))) }
            usleep(1_500_000)
            let dopo = stato()
            let ok = n == "tocco" ? dopo.contains("vista=altra") : !dopo.contains("MX=0 ") && dopo.contains("vista=home")
            print("ESITO \(ok ? "ok" : "MALE") giro \(giro) \(n) | \(prima) | \(dopo)")
            app.terminate()
        } }
    }
}
