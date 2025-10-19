# 🧠 ChatGPT with Memory

> AI that actually remembers you. Built with Next.js 15, shadcn/ui, and memof.ai API.

## ✨ Features

- 🎨 **Beautiful ChatGPT-like Interface** 
- 💬 **Real-time Chat** powered by OpenAI GPT-4
- 🧠 **Persistent Memory** across sessions (optional)
- ⚡ **Fast** - Sub-second retrieval
- 📊 **Evidence Display** - See which memories informed responses
- 🎯 **Modern UI** - Built with shadcn/ui
- 📱 **Responsive** - Works everywhere
- 🔒 **MIT Licensed** - Free & Open Source

## 🚀 Quick Start

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure environment:**
   \`\`\`bash
   cp .env.example .env.local
   # Add your OPENAI_API_KEY
   \`\`\`

3. **Run development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

4. **Open:** http://localhost:3000

## �� Enable Memory Feature

Memory requires the RAG API running on port 8000:

\`\`\`bash
# In another terminal
cd ../rag
docker compose up -d
\`\`\`

## 📖 Documentation

See [SETUP.md](SETUP.md) for detailed setup instructions.

## 📝 License

MIT - Free to use, modify, and distribute!

---

Made with ❤️ by [Akhshy Ganesh](https://github.com/akhshyganesh)
