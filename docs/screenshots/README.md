# Screenshots Directory

This directory contains UI screenshots for the project README.

## Required Screenshots

To complete the professional README, add the following screenshots:

1. **homepage.png** - Homepage showing event discovery with filters and search
2. **map-view.png** - Interactive map view with event markers and clustering
3. **event-detail.png** - Event detail page with ticket selection
4. **success-modal.png** - Purchase success celebration modal with confetti
5. **my-tickets.png** - My Tickets dashboard showing purchased tickets
6. **calendar.png** - Calendar view showing event timeline

## Screenshot Guidelines

### Recommended Specifications
- **Resolution**: 1920x1080 or higher
- **Format**: PNG (for best quality) or JPG
- **Browser**: Use Chrome/Firefox with window maximized
- **Wallet**: Connect MetaMask to show realistic state

### Capture Instructions

1. **Homepage** (`homepage.png`)
   - Navigate to `http://localhost:3000`
   - Show all events with search bar visible
   - Include filters panel if expanded
   - Capture full page or above-the-fold content

2. **Map View** (`map-view.png`)
   - Click on Map view toggle
   - Zoom to show clustered markers
   - Click a marker to show event popup (optional)

3. **Event Detail** (`event-detail.png`)
   - Click on any event card
   - Show event details, ticket options, and purchase button
   - Make sure event image is visible

4. **Success Modal** (`success-modal.png`)
   - Complete a purchase flow
   - Capture the celebration modal with confetti animation
   - Include transaction hash visible

5. **My Tickets** (`my-tickets.png`)
   - Navigate to `/mytickets`
   - Show at least 2-3 purchased tickets
   - Include QR codes if visible

6. **Calendar View** (`calendar.png`)
   - Click on Calendar view toggle
   - Show timeline with multiple events
   - Capture at least one week of events

## Screenshot Tools

### Windows
- **Built-in**: Win + Shift + S (Snipping Tool)
- **Full Page**: Browser extensions like "GoFullPage"

### Mac
- **Built-in**: Cmd + Shift + 4 (Selection) or Cmd + Shift + 3 (Full screen)
- **Full Page**: Browser extensions

### Browser Extensions
- **Awesome Screenshot** - Chrome/Firefox
- **Nimbus Screenshot** - Chrome/Firefox
- **GoFullPage** - Chrome (for full page captures)

## Optimization

After capturing, optionally optimize images:

```bash
# Using ImageMagick
mogrify -resize 1920x1080 -quality 85 *.png

# Using pngquant (lossless compression)
pngquant --quality=80-90 *.png
```

## Notes

- Keep file names exactly as specified in README.md
- Avoid including sensitive information (private keys, real addresses)
- Use test/demo data for screenshots
- Screenshots help potential employers/clients understand the project visually
