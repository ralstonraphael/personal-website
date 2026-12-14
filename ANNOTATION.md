# Component annotations

The project-specific answers live in profile.json. These component notes describe observations from implementation and testing.

| Component | What is it? | Why this choice? | What breaks? | What did the checks teach us? |
| --- | --- | --- | --- | --- |
| Profile | Structured roles, project evidence and deferred skills | One validator can check every project reference before a build | A status can become inaccurate even when it passes schema validation | The October game entry needed a release check. A working Ramp prototype also needed its own status. |
| Astro | Static portfolio with small browser scripts | Pages remain readable without a client framework | Root-relative styles fail under a project subdirectory unless the build knows its base | Serving the build at the intended path exercises more than opening the root preview. |
| Glass telemetry | Company-wide agent tracing and session metrics in production | Pair traces with user feedback to identify rework without collecting raw conversations | Tool completion alone can hide an unsuccessful session | Two simulated sessions with identical tool outcomes can require different amounts of user intervention. |
| Self-Improving Skills prototype | A simulated Glass failure comparison and Dojo owner review | Three examples make a regression visible without private traces | A rule deleting every deadline also loses the correct one | The broad rule passes two cases. Preserving explicit dates passes three. Approval remains a separate action. |
| Depth comparison | A slider between a prop and a predicted depth map | The same viewpoint lets visitors inspect a specific feature | One view cannot recover hidden geometry or precise dimensions | The tuning knob is a useful check because its face should be closer than the case. |
| Browser chatbot | Topic selection over approved text | Visitors can ask questions without sending questions to a provider | Ambiguous and compound questions can select the wrong entry | Removing a project name made an answer fail even with the right evidence ID. |
| Model route | A bounded server call with a grounding prompt and reply checks | The server controls the profile and provider key | A valid evidence ID cannot prove every sentence is true | A stub that always supplies an answer fails refusals. Manual reading remains necessary. |
| Voice | Transcription, the shared question path and speech output | A single answer policy covers typed and spoken requests | A transcription error changes the question | The mocked empty-transcript test stops before an answer is presented. |
| Tool loop | A validated request for recent public commits | Code limits arguments and calls | A model can request unknown tools or repeat calls | The loop tests exercise the cap and reject unsupported commit claims. |
| Bay wind | Canvas streaks follow a native dot cursor | The browser tracks the pointer directly while air trails behind | A pointer-only gesture excludes touch users and continuous animation can distract | Keep the controls native. The breeze stops with the pause setting or reduced motion, and water taps still work. |
