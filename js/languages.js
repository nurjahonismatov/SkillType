// languages.js - Typing texts for different languages and modes
export const languageData = {
  en: {
    words: [
      "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
      "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
      "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
      "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
      "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
      "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
      "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
      "than", "then", "now", "look", "only", "come", "its", "over", "think", "also"
    ],
    quotes: {
      short: [
        "The only way to do great work is to love what you do.",
        "Innovation distinguishes between a leader and a follower.",
        "Stay hungry, stay foolish."
      ],
      medium: [
        "In the middle of every difficulty lies opportunity. The best way to predict the future is to create it.",
        "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        "The future belongs to those who believe in the beauty of their dreams."
      ],
      long: [
        "Typing is a fundamental skill in the modern world. Improving your speed and accuracy can significantly boost productivity in both personal and professional life. Practice consistently and focus on accuracy first."
      ]
    },
    punctuation: "Hello, world! How are you? It's a beautiful day. Let's practice: 123, symbols @#$%.",
    numbers: "The year 2024 has 365 days. 3.14159 is pi. 2 + 2 = 4. 100% accuracy is the goal."
  },
  uz: { // Latin
    words: [
      "va", "bu", "bir", "uchun", "bilan", "ham", "o'z", "yoki", "agar", "lekin",
      "men", "sen", "u", "biz", "siz", "ular", "qanday", "nima", "qachon", "qayerda",
      "yaxshi", "yomon", "katta", "kichik", "tez", "sekin", "ko'p", "kam", "yangi", "eski",
      "ish", "uy", "maktab", "kitob", "so'z", "til", "odam", "bola", "oila", "do'st"
    ],
    quotes: {
      short: [
        "Bilim kuchi - eng katta boylik.",
        "Harakat qilmasang, hech narsa o'zgarmaydi.",
        "Muvaffaqiyat mehnat bilan keladi."
      ],
      medium: [
        "O'qish - bilim manbai. Har kuni yangi narsa o'rganish hayotingizni yaxshilaydi.",
        "Vaqt - eng qimmat resurs. Uni isrof qilmang, maqsadga erishing."
      ],
      long: [
        "Tez yozish ko'nikmasi zamonaviy dunyoda juda muhim. Aniqlik va tezlikni oshirish uchun muntazam mashq qiling. Xatolaringizni tahlil qilib, zaif joylarni yaxshilang."
      ]
    },
    punctuation: "Salom, dunyo! Qalaysiz? Bugun ajoyib kun. Mashq qilamiz: 123, belgilar @#$.",
    numbers: "2024-yil 365 kundan iborat. 3.14 pi. 5 + 5 = 10. 100% aniqlik maqsad."
  },
  uzcyr: { // Cyrillic
    words: [
      "ва", "бу", "бир", "учун", "билан", "ҳам", "ўз", "ёки", "агар", "лекин",
      "мен", "сен", "у", "биз", "сиз", "улар", "қандай", "нима", "қачон", "қаерда",
      "яхши", "ёмон", "катта", "кичик", "тез", "секин", "кўп", "кам", "янги", "эски"
    ],
    quotes: {
      short: [
        "Билим кучи - энг катта бойлик.",
        "Ҳаракат қилмасанг, ҳеч нарса ўзгармайди."
      ],
      medium: [
        "Ўқиш - билим манбаи. Ҳар куни янги нарса ўрганиш ҳаётингизни яхшилайди."
      ],
      long: [
        "Тез ёзиш кўникмаси замонавий дунёда жуда муҳим. Аниқлик ва тезликни ошириш учун мунтазам машқ қилинг."
      ]
    },
    punctuation: "Салом, дунё! Қалайсиз? Бугун ажойиб кун.",
    numbers: "2024-йил 365 кундан иборат. 3.14 пи."
  },
  ru: {
    words: [
      "и", "в", "не", "на", "я", "быть", "он", "с", "что", "а",
      "по", "это", "она", "этот", "к", "но", "они", "мы", "как", "из",
      "у", "который", "то", "за", "свой", "весь", "год", "от", "так", "о",
      "для", "ты", "же", "все", "тот", "мочь", "вы", "человек", "такой", "его"
    ],
    quotes: {
      short: [
        "Знание - сила.",
        "Действие важнее слов.",
        "Успех приходит к тем, кто работает."
      ],
      medium: [
        "Образование - ключ к успеху. Каждый день учитесь чему-то новому и развивайтесь.",
        "Время - самый ценный ресурс. Не тратьте его впустую, достигайте целей."
      ],
      long: [
        "Навык быстрого набора текста очень важен в современном мире. Регулярная практика улучшает скорость и точность. Анализируйте ошибки и работайте над слабыми местами."
      ]
    },
    punctuation: "Привет, мир! Как дела? Сегодня прекрасный день. Практикуем: 123, символы @#$.",
    numbers: "В 2024 году 365 дней. 3.14159 - число пи. 2 + 2 = 4."
  }
};

export function generateWords(lang, count) {
  const words = languageData[lang]?.words || languageData.en.words;
  let result = [];
  for (let i = 0; i < count; i++) {
    result.push(words[Math.floor(Math.random() * words.length)]);
  }
  return result.join(" ");
}

export function getQuote(lang, length) {
  const quotes = languageData[lang]?.quotes?.[length] || languageData.en.quotes[length];
  return quotes[Math.floor(Math.random() * quotes.length)];
}

export function getSpecialText(lang, type) {
  return languageData[lang]?.[type] || languageData.en[type] || "";
}