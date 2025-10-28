import { toast } from "react-hot-toast";

/**
 * Generate a 42-day calendar grid for a given month
 * @param {number} year - The year
 * @param {number} month - The month (0-11, where 0 is January)
 * @returns {Date[]} Array of 42 Date objects representing the calendar grid
 */
export function generateCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const startDate = new Date(firstDay);

  // Get the day of week (0 = Sunday, 1 = Monday, etc.)
  const dayOfWeek = firstDay.getDay();

  // Move back to the previous Sunday to start the grid
  startDate.setDate(startDate.getDate() - dayOfWeek);

  const days = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(startDate));
    startDate.setDate(startDate.getDate() + 1);
  }

  return days;
}

/**
 * Group events by date
 * @param {Array} events - Array of event objects with date property
 * @returns {Object} Object with date strings as keys and arrays of events as values
 */
export function groupEventsByDate(events) {
  if (!events || !Array.isArray(events)) {
    return {};
  }

  return events.reduce((grouped, event) => {
    if (!event.date) return grouped;

    // Extract just the date part (YYYY-MM-DD) from the ISO string
    const dateKey = new Date(event.date).toISOString().split("T")[0];

    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }

    grouped[dateKey].push(event);
    return grouped;
  }, {});
}

/**
 * Check if a date is today
 * @param {Date} date - The date to check
 * @returns {boolean} True if the date is today
 */
export function isToday(date) {
  if (!(date instanceof Date)) return false;

  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Check if two dates are the same day
 * @param {Date} date1 - First date
 * @param {Date} date2 - Second date
 * @returns {boolean} True if both dates are on the same day
 */
export function isSameDay(date1, date2) {
  if (!(date1 instanceof Date) || !(date2 instanceof Date)) return false;

  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
}

export function addToCalendar(
  { title, description, date, venue },
  calendarType = "google"
) {
  try {
    const start = new Date(date);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, "0");

    // Escape text for ICS (commas, semicolons, newlines)
    const esc = (v = "") => String(v)
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");

    let url;
    switch (calendarType) {
      case "google":
        const toGoogle = (t) =>
          `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(
            t.getUTCDate()
          )}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00Z`;
        url = new URL("https://calendar.google.com/calendar/render");
        url.searchParams.set("action", "TEMPLATE");
        url.searchParams.set("text", title || "Event");
        url.searchParams.set("details", description || "");
        url.searchParams.set("location", venue || "");
        url.searchParams.set("dates", `${toGoogle(start)}/${toGoogle(end)}`);
        break;
      case "outlook":
        const toOutlook = (t) =>
          `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(
            t.getUTCDate()
          )}T${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:00`;
        url = new URL("https://outlook.live.com/calendar/0/deeplink/compose");
        url.searchParams.set("subject", title || "Event");
        url.searchParams.set(
          "body",
          `${description || ""}\n\nLocation: ${venue || ""}`
        );
        url.searchParams.set("startdt", toOutlook(start));
        url.searchParams.set("enddt", toOutlook(end));
        break;
      case "apple":
        // Apple Calendar uses .ics file format
        const toIcs = (t) => t.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        const uid = `${Date.now()}-${Math.random().toString(36).slice(2)}@ticketdapp.local`;
        const dtstamp = toIcs(new Date());

        const icsContent = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "CALSCALE:GREGORIAN",
          "METHOD:PUBLISH",
          "PRODID:-//TicketDapp//Calendar//EN",
          "BEGIN:VEVENT",
          `UID:${uid}`,
          `DTSTAMP:${dtstamp}`,
          `DTSTART:${toIcs(start)}`,
          `DTEND:${toIcs(end)}`,
          `SUMMARY:${esc(title || "Event")}`,
          `DESCRIPTION:${esc(description || "")}`,
          `LOCATION:${esc(venue || "")}`,
          "END:VEVENT",
          "END:VCALENDAR",
        ].join("\r\n");

        const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
        const previewUrl = URL.createObjectURL(blob);
        // Open in a new tab to allow Safari/macOS/iOS to hand off to Calendar app
        window.open(previewUrl, "_blank");
        setTimeout(() => URL.revokeObjectURL(previewUrl), 5000);
        toast.success("Opening in Apple Calendar");
        return;
      default:
        throw new Error("Unknown calendar type");
    }

    window.open(url.toString(), "_blank");
    toast.success(
      `Added to ${calendarType === "google" ? "Google" : "Outlook"} Calendar`
    );
  } catch (e) {
    toast.error("We couldn't add this to your calendar");
  }
}
