// queries/part4_indexes.js
// Запуск: mongosh "ВАШ_URI" --file queries/part4_indexes.js

const db = db.getSiblingDB("spotify");

// ── Завдання 1. Аналіз запиту та індексація ──────────────────────────────────

// Крок 1: план виконання БЕЗ індексу
print("\n=== Завдання 1: explain() БЕЗ індексу ===");
const explainBefore = db.tracks
  .find({
    track_genre: "pop",
    "audio_features.danceability": { $gte: 0.7 },
  })
  .sort({ popularity: -1 })
  .explain("executionStats");
printjson({
  stage: explainBefore.executionStats.executionStages.stage,
  totalDocsExamined: explainBefore.executionStats.totalDocsExamined,
  totalKeysExamined: explainBefore.executionStats.totalKeysExamined,
  executionTimeMillis: explainBefore.executionStats.executionTimeMillis,
});

// Крок 2: створення складеного індексу
print("\n=== Створення індексу ===");
db.tracks.createIndex(
  { track_genre: 1, "audio_features.danceability": 1, popularity: -1 },
  { name: "genre_danceability_popularity" }
);
print("Індекс створено.");

// Крок 3: план виконання ПІСЛЯ створення індексу
print("\n=== Завдання 1: explain() ПІСЛЯ індексу ===");
const explainAfter = db.tracks
  .find({
    track_genre: "pop",
    "audio_features.danceability": { $gte: 0.7 },
  })
  .sort({ popularity: -1 })
  .explain("executionStats");
printjson({
  stage: explainAfter.executionStats.executionStages.stage,
  indexName: explainAfter.executionStats.executionStages.inputStage?.indexName,
  totalDocsExamined: explainAfter.executionStats.totalDocsExamined,
  totalKeysExamined: explainAfter.executionStats.totalKeysExamined,
  executionTimeMillis: explainAfter.executionStats.executionTimeMillis,
});

// ── Завдання 2. Складений індекс для пошуку музики під роботу ────────────────
print("\n=== Завдання 2: Складений індекс для фонової музики ===");
db.tracks.createIndex(
  {
    "audio_features.instrumentalness": 1,
    "audio_features.speechiness": 1,
    explicit: 1,
  },
  { name: "work_music_index" }
);
print("Індекс створено.");

const explainWork = db.tracks
  .find({
    "audio_features.instrumentalness": { $gt: 0.5 },
    "audio_features.speechiness": { $lt: 0.1 },
    explicit: false,
  })
  .explain("executionStats");
printjson({
  stage: explainWork.executionStats.executionStages.stage,
  indexName: explainWork.executionStats.executionStages.inputStage?.indexName,
  totalDocsExamined: explainWork.executionStats.totalDocsExamined,
  totalKeysExamined: explainWork.executionStats.totalKeysExamined,
  executionTimeMillis: explainWork.executionStats.executionTimeMillis,
});

// ── Завдання 3. Покривний запит (аналіз у README) ────────────────────────────
print("\n=== Завдання 3: Перевірка покривного запиту ===");
const explainCovered = db.tracks
  .find(
    { track_genre: "pop", popularity: { $gte: 70 } },
    { _id: 0, track_genre: 1, popularity: 1 }
  )
  .explain("executionStats");
printjson({
  stage: explainCovered.executionStats.executionStages.stage,
  indexName:
    explainCovered.executionStats.executionStages.inputStage?.indexName,
  totalDocsExamined: explainCovered.executionStats.totalDocsExamined,
  totalKeysExamined: explainCovered.executionStats.totalKeysExamined,
});
