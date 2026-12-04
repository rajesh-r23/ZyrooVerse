export default async function handler(req, res) {
  const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=9&access_token=${process.env.INSTAGRAM_TOKEN}`;
  const r = await fetch(url);
  const data = await r.json();
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate");
  res.status(r.ok ? 200 : 500).json(data);
}