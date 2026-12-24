const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions
  ]
});

client.on('ready', () => {
  console.log(`${client.user.tag} 켜짐`);
});

// 인증 (✅ 누르면 역할 지급)
client.on('messageReactionAdd', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.emoji.name !== '✅') return;

  const member = await reaction.message.guild.members.fetch(user.id);
  const role = reaction.message.guild.roles.cache.find(r => r.name === 'Member');

  if (role) {
    await member.roles.add(role);
  }
});

// 도배 방지 (5초 안에 10회 → 1시간 타임아웃)
const spamMap = new Map();

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const userId = message.author.id;
  const now = Date.now();

  if (!spamMap.has(userId)) spamMap.set(userId, []);
  const times = spamMap.get(userId);

  times.push(now);
  const recent = times.filter(t => now - t < 5000);
  spamMap.set(userId, recent);

  if (recent.length >= 10) {
    try {
      await message.member.timeout(60 * 60 * 1000, '도배');
      message.channel.send(`${message.author} 도배로 1시간 타임아웃`);
    } catch (e) {}
    spamMap.delete(userId);
  }
});

client.login('MTU4NDUzNjk4MDAxOTIxNjQ2Ng.GdWHJq.i0cd8FAuZ-rnHGcrXlIiY-3YRjFnErXuwg90oo');
