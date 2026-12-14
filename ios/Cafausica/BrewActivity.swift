import Foundation
import ActivityKit

// Il timer del brew sulla schermata bloccata, nella Dynamic Island e in StandBy.
// Questo file è compilato sia nell'app sia nell'estensione CafausicaLiveActivity.
struct BrewActivityAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        var stepText: String
        var nextText: String
        var stepIndex: Int
        var stepCount: Int
        var stepStart: Date
        var stepEnd: Date
        var brewStart: Date
        var brewEnd: Date
        var finished: Bool
    }

    var recipeName: String
    var english: Bool
}
