import SwiftUI

public struct ContentView: View {
    @ObservedObject private var model: SyncViewModel

    public init(model: SyncViewModel) { self.model = model }

    public var body: some View {
        NavigationStack {
            List {
                Section("同步状态") {
                    Text(model.state.message)
                    if let snapshot = model.snapshot {
                        Text("上次更新：\(snapshot.lastSyncAt.formatted())")
                        Text("学期：\(snapshot.scope.semesterID)")
                    }
                    Button("手动同步") { Task { await model.synchronize() } }
                        .disabled(!model.canSynchronize)
                }
                if let data = model.snapshot?.data {
                    Section("课表") {
                        ForEach(data.courses) { course in
                            VStack(alignment: .leading) {
                                Text(course.name)
                                Text("\(course.time) · \(course.location)").font(.caption)
                            }
                        }
                        if data.courses.isEmpty { Text("暂无课程") }
                    }
                    Section("考试") {
                        ForEach(data.exams) { exam in
                            VStack(alignment: .leading) {
                                Text(exam.courseName)
                                Text("\(exam.time) · \(exam.location)").font(.caption)
                            }
                        }
                        if data.exams.isEmpty { Text("暂无考试") }
                    }
                    Section("成绩") {
                        ForEach(data.grades) { grade in
                            HStack { Text(grade.courseName); Spacer(); Text(grade.score) }
                        }
                        if data.grades.isEmpty { Text("暂无成绩") }
                    }
                }
            }
            .navigationTitle("希校园")
            .task { await model.start() }
            .alert("同步提示", isPresented: Binding(
                get: { model.manualErrorMessage != nil },
                set: { if !$0 { model.dismissManualError() } }
            )) {
                Button("好", role: .cancel) { model.dismissManualError() }
            } message: {
                Text(model.manualErrorMessage ?? "")
            }
        }
    }
}
