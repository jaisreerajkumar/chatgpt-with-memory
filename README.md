# 🧠 ChatGPT with Memory

> AI that actually remembers you. A modern ChatGPT-like interface with persistent memory powered by memof.ai, built with Next.js 15, TypeScript, and shadcn/ui.

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.1-blue)](https://reactjs.org/)

## ✨ Features

- 🎨 **Beautiful ChatGPT-like Interface** - Clean, modern UI inspired by ChatGPT
- 💬 **Real-time Chat** - Powered by OpenAI GPT-4/GPT-4o with streaming responses
- 🧠 **Persistent Memory** - Optional memory across sessions via [memof.ai](https://memof.ai) API
- 📊 **Evidence Display** - See which memories informed AI responses with confidence scores
- 💾 **Conversation History** - SQLite-based local storage for all your conversations
- 🎯 **Modern UI** - Built with shadcn/ui and Tailwind CSS
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- 🌓 **Dark Mode** - Beautiful dark theme for comfortable viewing
- ⚙️ **Flexible Configuration** - Use your own OpenAI API key or shared instance
- 🔒 **Privacy-First** - All data stored locally, memory feature is optional
- 🚀 **Fast & Lightweight** - Optimized for performance with sub-second responses

## 🏗️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI Library**: [React 19](https://reactjs.org/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Component Library**: [shadcn/ui](https://ui.shadcn.com/)
- **AI Integration**: [LangChain](https://langchain.com/) + [OpenAI](https://openai.com/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Database**: [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- **Memory API**: [memof.ai](https://memof.ai)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x or higher
- npm, yarn, or pnpm
- OpenAI API key (get one from [OpenAI Platform](https://platform.openai.com/))
- (Optional) memof.ai API key for memory features

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/akhshyganesh/chatgpt-with-memory.git
   cd chatgpt-with-memory
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your OpenAI API key to `.env.local`:
   ```env
   OPENAI_API_KEY=your-openai-api-key-here
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🧠 Enabling Memory Features

The memory feature is powered by [memof.ai](https://memof.ai), which provides intelligent memory storage and retrieval for AI conversations.

### Setup Steps:

1. **Get your memof.ai API key** from [memof.ai](https://memof.ai)

2. **Configure in the app:**
   - Click the settings icon in the top-right corner
   - Enter your memof.ai API key in the "Memory API Key" field
   - Toggle "Use Memory" to enable memory features

3. **Start chatting!** The AI will now remember context from previous conversations

### How Memory Works:

- **Automatic Storage**: Important information from conversations is automatically stored
- **Intelligent Retrieval**: Relevant memories are retrieved based on conversation context
- **Evidence Display**: See which memories were used with confidence scores
- **Privacy Control**: Toggle memory on/off anytime, stored locally when disabled

## 📁 Project Structure

```
chatgpt-with-memory/
├── src/
│   ├── app/                    # Next.js 15 App Router
│   │   ├── api/               # API routes
│   │   │   ├── chat/         # Chat API endpoint
│   │   │   └── conversations/ # Conversation management
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx          # Main application page
│   │
│   ├── components/            # React components
│   │   ├── chat/             # Chat-related components
│   │   │   ├── ChatInterface.tsx    # Main chat interface
│   │   │   ├── ChatMessage.tsx      # Individual message
│   │   │   ├── ChatInput.tsx        # Message input
│   │   │   ├── MemoryBadge.tsx      # Memory evidence display
│   │   │   └── LoadingSkeleton.tsx  # Loading states
│   │   ├── ui/               # shadcn/ui components
│   │   ├── ConversationSidebar.tsx
│   │   ├── Settings.tsx
│   │   └── Onboarding.tsx
│   │
│   ├── lib/                   # Utilities and configurations
│   │   ├── db.ts             # SQLite database layer
│   │   ├── memory-api.ts     # memof.ai API client
│   │   ├── store.ts          # Zustand state management
│   │   ├── config.ts         # App configuration
│   │   ├── constants.ts      # Constants and enums
│   │   └── utils.ts          # Utility functions
│   │
│   └── types/                 # TypeScript type definitions
│       └── index.ts
│
├── public/                    # Static assets
├── LICENSE                    # MIT License
├── CONTRIBUTING.md            # Contribution guidelines
├── README.md                  # This file
├── package.json              # Project dependencies
├── tsconfig.json             # TypeScript configuration
├── next.config.ts            # Next.js configuration
├── tailwind.config.ts        # Tailwind CSS configuration
└── components.json           # shadcn/ui configuration
```

## 🎯 Key Features Explained

### Conversation Management
- Create multiple conversation threads
- Automatic title generation for conversations
- Delete conversations with confirmation
- Search and filter conversations
- Persistent storage in SQLite

### Message Types
- User messages with timestamp
- AI responses with streaming
- System messages for onboarding
- Loading skeletons for better UX

### Memory Integration
- Automatic memory storage during conversations
- Context-aware memory retrieval
- Visual memory badges showing evidence
- Confidence scores for retrieved memories
- Toggle memory on/off per conversation

### Configuration Options
- **API Mode**: Use your own OpenAI key or shared instance
- **Model Selection**: Choose from GPT-4, GPT-4o, GPT-4 Turbo
- **Memory Toggle**: Enable/disable memory features
- **Dark Mode**: Automatic theme switching

## 🛠️ Available Scripts

```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm start            # Start production server

# Code Quality
npm run lint         # Run ESLint
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with:

```env
# Required
OPENAI_API_KEY=your-openai-api-key

# Optional (for server-side memory features)
MOA_API_KEY=your-memof-ai-api-key
```

### User Configuration

Users can configure the following in the Settings panel:
- OpenAI API key (own key mode)
- memof.ai API key (for memory features)
- AI model selection
- Memory toggle

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Quick Contribution Guide:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [memof.ai](https://memof.ai) - Memory API service
- [OpenAI](https://openai.com/) - GPT models
- [Vercel](https://vercel.com/) - Deployment platform

## 📞 Support

- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/akhshyganesh/chatgpt-with-memory/issues)
- 💡 **Feature Requests**: [GitHub Issues](https://github.com/akhshyganesh/chatgpt-with-memory/issues)
- 📧 **Email**: [Your Email]

## 🗺️ Roadmap

- [ ] Multi-user support with authentication
- [ ] Export conversations to Markdown/PDF
- [ ] Voice input/output
- [ ] Custom system prompts
- [ ] Plugin system for extensions
- [ ] Mobile app (React Native)
- [ ] Self-hosted memory service option

---

<div align="center">

**Made with ❤️ by [Akhshy Ganesh](https://github.com/akhshyganesh)**

If you find this project helpful, please consider giving it a ⭐️!

</div>
