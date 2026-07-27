module.exports = async (req, res) => {
  const icsUrl = process.env.BOOKING_ICS_URL;

  if (!icsUrl) {
    res.status(200).json({ busy: [] });
    return;
  }

  try {
    const icsRes = await fetch(icsUrl);
    const text = await icsRes.text();
    const busy = parseIcs(text);
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({ busy });
  } catch (err) {
    res.status(200).json({ busy: [] });
  }
};

function parseIcs(text) {
  const events = text.split('BEGIN:VEVENT').slice(1);
  const busy = [];
  for (const block of events) {
    const startMatch = block.match(/DTSTART[^:]*:(\d{8})/);
    const endMatch = block.match(/DTEND[^:]*:(\d{8})/);
    if (startMatch && endMatch) {
      busy.push({ start: toIso(startMatch[1]), end: toIso(endMatch[1]) });
    }
  }
  return busy;
}

function toIso(yyyymmdd) {
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}
