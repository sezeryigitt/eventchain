import { toast } from "react-hot-toast";

export function generateCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const startDate = new Date(firstDay);

  const dayOfWeek = firstDay.getDay();

  startDate.setDate(startDate.getDate() - dayOfWeek);

  const days = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(startDate));
    startDate.setDate(startDate.getDate() + 1);
  }

  return days;
}

export function groupEventsByDate(events) {
  if (!events || !Array.isArray(events)) {
    return {};
  }

  return events.reduce((grouped, event) => {
    if (!event.date) return grouped;

    const dateKey = new Date(event.date).toISOString().split("T")[0];

    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }

    grouped[dateKey].push(event);
    return grouped;
  }, {});
}

export function isToday(date) {
  if (!(date instanceof Date)) return false;

  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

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
