# NativeTabs Migration - Testing Checklist

This checklist documents manual testing for the NativeTabs + SF Symbols migration.

**Status**: Ready for testing  
**Date Created**: 2026-04-04  
**Implementation Commits**:
- `eaf86f6` - feat: migrate navigation to NativeTabs with SF Symbols
- `101cfd2` - chore: add Jest testing framework and component tests

---

## Pre-Testing Setup

```bash
# 1. Install dependencies (if not done)
npm ci

# 2. Clear cache and start Expo
npx expo start --clear

# 3. Open Expo Go app on device/simulator
# Scan QR code from terminal
```

---

## Automated Testing ✅

- [x] Jest tests pass locally: `npm run test`
- [x] Linting passes: `npm run lint`
- [x] TypeScript check passes: `npx tsc --noEmit`
- [x] GitHub Actions workflow configured: `.github/workflows/test.yml`

---

## Manual Testing Checklist

### 1. Navigation Rendering

- [ ] App starts without errors in Expo Go
- [ ] Tab bar appears at bottom of screen
- [ ] All three tabs visible: Board, Scenes, Settings
- [ ] Tab labels display correctly
- [ ] SF Symbols render (not blank)
- [ ] No Ionicons visible (should use SF Symbols only)
- [ ] Tab bar doesn't overlap content (safe area respected)

**SF Symbol Icons to Verify:**
- [ ] Board tab: `list.dash` icon
- [ ] Scenes tab: `photo` icon
- [ ] Settings tab: `gearshape.fill` icon

### 2. Tab Navigation

- [ ] **Board Tab**: 
  - [ ] Tapping Board tab loads BoardScreen
  - [ ] Categories display with buttons
  - [ ] Tab switches smoothly
  - [ ] No lag or delays

- [ ] **Scenes Tab**:
  - [ ] Tapping Scenes tab loads ScenesScreen
  - [ ] Scene selector displays
  - [ ] Scene view with hotspots loads
  - [ ] Tab switches smoothly

- [ ] **Settings Tab**:
  - [ ] Tapping Settings tab loads SettingsScreen
  - [ ] Grid complexity selector visible
  - [ ] Speech rate/pitch sliders visible
  - [ ] Tab switches smoothly

### 3. State Persistence Across Tabs

**Test Sentence Building State:**
- [ ] Click symbol on Board tab to add to sentence
- [ ] Sentence appears in SentenceStrip at bottom
- [ ] Switch to Scenes tab
- [ ] Sentence still visible in SentenceStrip
- [ ] Add another symbol from Scenes
- [ ] Sentence updates correctly
- [ ] Switch back to Board, sentence persists
- [ ] Clear sentence, verify it clears in SentenceStrip

**Test Profile State:**
- [ ] Change grid complexity in Settings
- [ ] Switch to Board tab
- [ ] Grid layout reflects complexity change
- [ ] Switch to Scenes tab, then back to Board
- [ ] Grid complexity setting persists

### 4. Component Functionality

**SentenceStrip (Bottom Bar):**
- [ ] Appears on Board tab
- [ ] Appears on Scenes tab
- [ ] Does NOT appear on Settings tab (expected)
- [ ] Speak button works (plays TTS)
- [ ] Backspace removes last symbol
- [ ] Clear button removes all symbols
- [ ] Symbols display with images

**Board Tab:**
- [ ] Categories load and display
- [ ] Buttons show symbol images
- [ ] Clicking button adds symbol to sentence
- [ ] Symbol vocalization triggers TTS
- [ ] CategoryRow scrolls horizontally

**Scenes Tab:**
- [ ] Scene selector displays list of scenes
- [ ] Tapping scene updates view
- [ ] Hotspot buttons visible on scene
- [ ] Hotspots add symbols to sentence
- [ ] Tapping hotspot triggers TTS

**Settings Tab:**
- [ ] Grid rows/columns selector works
- [ ] Speech rate slider works (0.3x - 2.0x)
- [ ] Speech pitch slider works
- [ ] Test voice button speaks
- [ ] Backup/export creates JSON file
- [ ] Restore/import loads data
- [ ] Changes persist after app restart

### 5. Orientation & Layout

- [ ] App locked to landscape (expected)
- [ ] Tab bar positioned correctly in landscape
- [ ] Content doesn't overflow on tab bar
- [ ] Safe area insets correct on all tabs
- [ ] No content hidden behind tab bar
- [ ] No content hidden in notch/safe area

### 6. Performance

- [ ] Tab switching is smooth (60fps)
- [ ] No lag when adding symbols
- [ ] No lag when switching tabs
- [ ] No memory warnings in console
- [ ] App doesn't freeze or stutter

### 7. Error Handling

- [ ] No red error screens
- [ ] No console errors when switching tabs
- [ ] No TypeScript errors in debugger
- [ ] Network errors (if any) handled gracefully
- [ ] No crashes on rapid tab switching

---

## Regression Testing

### SentenceStrip Cross-Tab Functionality
- [ ] State persists when switching from Board → Scenes
- [ ] State persists when switching from Scenes → Board
- [ ] State persists when switching from Board → Settings → Board
- [ ] Clear functionality works across all tabs

### TTS Functionality
- [ ] Speech plays when adding symbols
- [ ] Speech rate setting works
- [ ] Speech pitch setting works
- [ ] Stop button works
- [ ] No speech errors in console

### Data Persistence
- [ ] Profile settings saved after app restart
- [ ] Backed-up data restores correctly
- [ ] No data loss when switching tabs
- [ ] Symbol cache works (images load correctly)

### No Breaking Changes
- [ ] All original features work
- [ ] No new console warnings
- [ ] No accessibility issues (VoiceOver/TalkBack still works)
- [ ] No touch interaction issues

---

## Device Testing (Optional)

If testing beyond Expo Go, use these commands:

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Custom build via EAS
eas build --platform ios --profile preview
eas build --platform android --profile preview
```

**iOS Specifics:**
- [ ] Native tab indicators work
- [ ] Swipe gestures work
- [ ] Safe area respected (notch, home indicator)
- [ ] SF Symbols render properly

**Android Specifics:**
- [ ] Tab bar at bottom
- [ ] Material Design spacing respected
- [ ] Back gesture works with tab navigation
- [ ] Status bar integration correct

---

## Test Results

| Test Area | Status | Notes |
|-----------|--------|-------|
| Navigation Rendering | ⏳ Pending | |
| Tab Navigation | ⏳ Pending | |
| State Persistence | ⏳ Pending | |
| Component Functionality | ⏳ Pending | |
| Orientation & Layout | ⏳ Pending | |
| Performance | ⏳ Pending | |
| Error Handling | ⏳ Pending | |
| Regression Testing | ⏳ Pending | |
| Expo Go Testing | ⏳ Pending | |

---

## Sign-Off

- [ ] All tests passed
- [ ] No blocking issues found
- [ ] Ready for production deployment
- [ ] Tester Name: _______________
- [ ] Test Date: _______________

---

## Issues Found

Document any issues here:

```
Issue 1:
- Description:
- Steps to reproduce:
- Expected behavior:
- Actual behavior:
- Severity: (Critical/High/Medium/Low)
```

---

## Notes

- Automated tests verify component structure and rendering
- Manual testing validates user interactions and visual appearance
- Device testing recommended before production release
- CI/CD will run automated tests on every commit

For questions, refer to: `/Users/SXOF/.claude/plans/cozy-squishing-biscuit.md`
