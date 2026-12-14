import WidgetKit
import SwiftUI
import ActivityKit

// Estensione che disegna il timer del brew fuori dall'app:
// schermata bloccata, Dynamic Island e StandBy.

@main
struct CafausicaLiveActivityBundle: WidgetBundle {
    var body: some Widget {
        BrewTimerLiveActivity()
    }
}

private let tealLight = Color(red: 0.639, green: 0.788, blue: 0.780)   // #A3C9C7
private let paper = Color(red: 0.925, green: 0.898, blue: 0.847)       // #ECE5D8
private let ink = Color(red: 0.078, green: 0.075, blue: 0.071)         // #141312

struct BrewTimerLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: BrewActivityAttributes.self) { context in
            BrewLockScreenView(context: context)
                .activityBackgroundTint(ink)
                .activitySystemActionForegroundColor(paper)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Text(context.attributes.recipeName)
                        .font(.headline)
                        .foregroundColor(paper)
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    BrewCountdown(state: context.state, size: 28)
                        .frame(maxWidth: 96, alignment: .trailing)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    BrewStepLines(context: context)
                }
            } compactLeading: {
                Image(systemName: "cup.and.saucer.fill")
                    .foregroundColor(tealLight)
            } compactTrailing: {
                BrewCountdown(state: context.state, size: 15)
                    .frame(maxWidth: 52, alignment: .trailing)
            } minimal: {
                Image(systemName: "cup.and.saucer.fill")
                    .foregroundColor(tealLight)
            }
            .keylineTint(tealLight)
        }
    }
}

// Il conto alla rovescia del passo in corso.
struct BrewCountdown: View {
    let state: BrewActivityAttributes.ContentState
    let size: CGFloat

    var body: some View {
        if state.finished {
            Image(systemName: "checkmark")
                .font(.system(size: size, weight: .semibold))
                .foregroundColor(tealLight)
        } else {
            Text(timerInterval: state.stepStart...state.stepEnd, countsDown: true)
                .font(.system(size: size, weight: .semibold, design: .rounded))
                .monospacedDigit()
                .foregroundColor(paper)
                .multilineTextAlignment(.trailing)
        }
    }
}

// Il passo in corso e quello che viene dopo.
struct BrewStepLines: View {
    let context: ActivityViewContext<BrewActivityAttributes>

    var body: some View {
        let state = context.state
        let english = context.attributes.english
        VStack(alignment: .leading, spacing: 4) {
            Text(state.finished ? (english ? "Brew ready." : "Brew pronto.") : state.stepText)
                .font(.subheadline)
                .foregroundColor(paper)
                .lineLimit(2)
            if !state.finished && !state.nextText.isEmpty {
                Text((english ? "Next: " : "Poi: ") + state.nextText)
                    .font(.caption)
                    .foregroundColor(paper.opacity(0.7))
                    .lineLimit(1)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// Schermata bloccata e StandBy.
struct BrewLockScreenView: View {
    let context: ActivityViewContext<BrewActivityAttributes>

    var body: some View {
        let state = context.state
        let english = context.attributes.english
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline) {
                Text(context.attributes.recipeName)
                    .font(.headline)
                    .foregroundColor(paper)
                    .lineLimit(1)
                Spacer(minLength: 8)
                Text(state.finished ? (english ? "Ready" : "Pronto") : "\(state.stepIndex + 1)/\(state.stepCount)")
                    .font(.subheadline.weight(.semibold))
                    .foregroundColor(tealLight)
            }
            HStack(alignment: .center, spacing: 12) {
                Text(state.finished ? (english ? "Brew ready. Enjoy the sip." : "Brew pronto. Buon sorso.") : state.stepText)
                    .font(.body)
                    .foregroundColor(paper)
                    .lineLimit(3)
                    .frame(maxWidth: .infinity, alignment: .leading)
                BrewCountdown(state: state, size: 40)
                    .frame(width: 112, alignment: .trailing)
            }
            if !state.finished {
                ProgressView(timerInterval: state.brewStart...state.brewEnd, countsDown: false) {
                    EmptyView()
                } currentValueLabel: {
                    EmptyView()
                }
                .tint(tealLight)
                if !state.nextText.isEmpty {
                    Text((english ? "Next: " : "Poi: ") + state.nextText)
                        .font(.footnote)
                        .foregroundColor(paper.opacity(0.7))
                        .lineLimit(1)
                }
            }
        }
        .padding(16)
    }
}
