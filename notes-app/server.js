const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'notes.json');

// папку создаю date
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

// notes.json иниц
if (!fs.existsSync(DATA_FILE)) {
  const initialNotes = [
    {
      id: 1,
      title: "Сдать отчет",
      content: "Необходимо подготовить отчет по проекту до 25 июля.",
      date: "2024-07-23",
      tag: "работа"
    },
    {
      id: 2,
      title: "Купить продукты",
      content: "Молоко, яйца, хлеб, фрукты.",
      date: "2024-07-24",
      tag: "список покупок"
    },
    {
      id: 3,
      title: "Прочитать книгу",
      content: "Продолжить чтение 'Чистый код'.",
      date: "2024-07-25",
      tag: "личное"
    }
  ];
  fs.writeFileSync(DATA_FILE, JSON.stringify(initialNotes, null, 2), 'utf8');
}

app.use(express.json());
app.use(express.static('public'));

//  APIшки

app.get('/api/notes', (req, res) => {
  const notes = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const notes = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const { title, content, tag } = req.body;

  if (!title || !tag) {
    return res.status(400).json({ error: 'Заголовок и тег обязательны' });
  }

  const newNote = {
    id: Date.now(),
    title: title.trim(),
    content: content?.trim() || '',
    date: new Date().toISOString().split('T')[0],
    tag
  };

  notes.push(newNote);
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8');
  res.status(201).json(newNote);
});

app.put('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, content, tag } = req.body;
  let notes = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

  if (!title || !tag) {
    return res.status(400).json({ error: 'Заголовок и тег обязательны' });
  }

  const index = notes.findIndex(note => note.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Заметка не найдена' });
  }

  notes[index] = { ...notes[index], title: title.trim(), content: content?.trim() || '', tag };
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8');
  res.json(notes[index]);
});

app.delete('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  let notes = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

  const initialLength = notes.length;
  notes = notes.filter(note => note.id !== id);

  if (notes.length === initialLength) {
    return res.status(404).json({ error: 'Заметка не найдена' });
  }

  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), 'utf8');
  res.status(204).send();
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});