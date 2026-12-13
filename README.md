# telegram-bot-analytics

Analytics dashboard for Telegram bots.

## Features

- User tracking and retention
- Event funnel
- Cohort analysis (planned)
- Real-time dashboard
- Export to CSV/JSON (planned)

## Quick start

```bash
npm install
npm run dev
# dashboard: http://localhost:3001
# POST events to http://localhost:3001/event
```

## Event format

```json
{ "type": "message", "userId": 123, "chatId": 456, "data": {} }
```

## License

MIT