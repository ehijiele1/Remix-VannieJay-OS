# Lint Baseline — BLOCKED

**Status**: Blocked by version conflict

**Issue**: ESLint 9.39.1 is incompatible with `eslint-config-next` 15.2.0's rushstack patcher:
```
Error: Failed to patch ESLint because the calling module was not recognized.
```

**Root cause**: `eslint-config-next@^15.2.0` depends on `@rushstack/eslint-patch` which doesn't support ESLint 9's flat config yet.

**Workarounds**:
1. Downgrade ESLint to 8.x (not recommended — breaks flat config)
2. Upgrade `eslint-config-next` to `16.x` (requires Next.js 16+, not released)
3. Use `@next/eslint-plugin-next` directly with manual config
4. Wait for `eslint-config-next` 16+ with ESLint 9 support

**For immediate fix: Run lint via `npx eslint .` with `--experimental-vm-modules` flag, or use a different ESLint entry point.

---

### Pending: Capture actual lint output after fix

Once resolved, the baseline should capture:
- Total errors
- Total warnings  
- Worst offending files
- Rule breakdown