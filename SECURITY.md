# Deployment security notes

- Never put OpenAI or other provider secrets in Expo source or an `EXPO_PUBLIC_*` variable. Mobile builds are public to their recipients.
- Chat is disabled by default. Set `EXPO_PUBLIC_CHAT_ENDPOINT` only to the HTTPS URL of a trusted chat backend. It should validate the Firebase ID token, enforce per-user authorization and rate limits, avoid logging messages, and keep any provider key on the server. Accept `{"message":"..."}` and respond with `{"reply":"..."}`. No chat backend is included.
- Client-side paths are not access control. Verify deployed Firestore and Storage rules restrict user documents, chats, and uploaded profile images to their authorized owners before accepting real user data.
- Do not configure a chat backend for sensitive health information without an appropriate data handling and retention review.
