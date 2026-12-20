# StyleTry-HCI

Maintain this full-stack HCI and privacy-aware virtual try-on platform. Treat sibling original-repos as read-only. Keep the independent Git history. Use local Git identity only and verify the active GitHub account is nishanadhkl before GitHub operations. Keep the repository private until explicitly authorized.

- Preserve authentication, products, variants, cart, checkout, orders, admin, virtual try-on and recommendations.
- Work incrementally on hci-privacy-extension for research changes. Keep main stable.
- Verify data flows in code before making privacy or local-processing claims. Never commit secrets, photos, tokens, database exports or local configuration. Keep sample data synthetic and opt-in.
- Describe approximate visual alignment. Never promise exact fit or present rule-based scores as AI confidence or probability.
- Prefer reusable accessible components and hooks. Keep TryOn.jsx focused. Test keyboard interaction, media cleanup, permission denial and failure paths.
- Run npm run build in frontend after meaningful frontend changes. Run ./mvnw test and ./mvnw package in backend after meaningful backend changes using a dedicated development database.
- Record observed results and limitations. Distinguish proposed HCI research from completed studies. Do not collect participant data automatically.
