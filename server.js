import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Configuration from environment variables
const PORT = process.env.PORT || 3000;

// Check if MongoDB URI is set
if (!process.env.MONGODB_URI) {
  console.error('ERROR: MONGODB_URI must be set in environment variables');
  console.error('Create a .env file with your MongoDB Atlas connection string. See .env.example');
  process.exit(1);
}

// Define the Song schema and model
const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Song = mongoose.model('Song', songSchema);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Get all songs
app.get('/songs', (req, res) => {
  Song.find().sort({ createdAt: -1 })
    .then(songs => {
      res.json(songs);
    })
    .catch(error => {
      console.error('Error getting songs:', error);
      res.status(500).json({ error: 'Failed to get songs' });
    });
});

// Create new song
app.post('/songs', (req, res) => {
  const { title, artist } = req.body;

  if (!title || !artist) {
    res.status(400).json({ error: 'Title and artist are required' });
    return;
  }

  const newSong = new Song({
    title,
    artist
  });

  newSong.save()
    .then(savedSong => {
      res.status(201).json(savedSong);
    })
    .catch(error => {
      console.error('Error adding song:', error);
      res.status(500).json({ error: 'Failed to save song' });
    });
});

// Delete song by ID
app.delete('/songs/:id', (req, res) => {
  Song.findByIdAndDelete(req.params.id)
    .then(deletedSong => {
      if (!deletedSong) {
        res.status(404).json({ error: 'Song not found' });
        return;
      }
      res.json(deletedSong);
    })
    .catch(error => {
      console.error('Error deleting song:', error);
      res.status(500).json({ error: 'Failed to delete song' });
    });
});

app.listen(PORT, () => {
  console.log(`Playlist server running on port ${PORT}`);
});
