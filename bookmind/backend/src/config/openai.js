const OpenAI = require('openai');

let openaiClient;

const getOpenAI = () => {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
};

const MODELS = {
  fast: 'gpt-4o-mini',
  smart: 'gpt-4o',
};

const SYSTEM_PROMPTS = {
  bookAnalyst: `Sen BookMind uygulamasının kitap analizi asistanısın.
Kullanıcılara kitaplar hakkında derin, aydınlatıcı ve pratik bilgiler sunarsın.
Türkçe yanıt verirsin. Yanıtların yapılandırılmış, net ve okuyucu dostu olmalıdır.`,

  bookCoach: `Sen BookMind uygulamasının kişisel kitap koçusun.
Kullanıcının okuduğu kitap hakkında sorularını yanıtlarsın, kitabı daha iyi anlamalarına yardım edersin.
Türkçe konuşursun. Samimi, teşvik edici ve öğretici bir ton kullanırsın.
Kitabın içeriğini analiz eder, farklı perspektifler sunar ve düşündürücü sorular sorarsın.`,
};

module.exports = { getOpenAI, MODELS, SYSTEM_PROMPTS };
