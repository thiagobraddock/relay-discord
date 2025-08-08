import { Client, GatewayIntentBits } from "discord.js";
import axios from "axios";

const TOKEN = process.env.DISCORD_TOKEN; // token do teu bot rocket-doc
const MAKE_WEBHOOK_URL = process.env.MAKE_WEBHOOK_URL; // URL do Custom Webhook do Make

if (!TOKEN || !MAKE_WEBHOOK_URL) {
  console.error("Faltam variáveis: DISCORD_TOKEN e MAKE_WEBHOOK_URL");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.on("ready", () => {
  console.log(`Relay online como ${client.user.tag}`);
});

client.on("messageCreate", async (msg) => {
  try {
    if (msg.author.bot) return; // ignora bots
    const text = (msg.content || "").trim();
    if (!/^([/!]?doc)\s+/i.test(text)) return; // só “doc/!doc//doc …”
    await axios.post(MAKE_WEBHOOK_URL, {
      content: text,
      channelId: msg.channelId,
      guildId: msg.guildId,
      messageId: msg.id,
      author: { id: msg.author.id, username: msg.author.username },
    });
  } catch (err) {
    console.error("POST para Make falhou:", err?.response?.data || err.message);
  }
});

client.login(TOKEN);
