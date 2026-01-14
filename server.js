import express from "express";

const app = express();
app.use(express.json());

/*
  Movie data
  - Two rows on the page: Popular + High Rating
  - Each movie needs a unique id
  - youtubeId is used for the trailer embed
*/

const popularMovies = [
  { id: 1, title: "Avatar", year: 2009, youtubeId: "5PSNL1qE6VY" },
  { id: 2, title: "Titanic", year: 1997, youtubeId: "2e-eXJ6HgkQ" },
  { id: 3, title: "The Dark Knight", year: 2008, youtubeId: "EXeTwQWrcwY" },
  { id: 4, title: "Jurassic Park", year: 1993, youtubeId: "lc0UehYemQA" },
  { id: 5, title: "The Matrix", year: 1999, youtubeId: "vKQi3bBA1y8" },
  { id: 6, title: "Forrest Gump", year: 1994, youtubeId: "bLvqoHBptjg" },
  { id: 7, title: "Pulp Fiction", year: 1994, youtubeId: "s7EdQ4FqbhY" },
  { id: 8, title: "Inception", year: 2010, youtubeId: "YoHD9XEInc0" },
  { id: 9, title: "Interstellar", year: 2014, youtubeId: "zSWdZVtXT7E" },
  { id: 10, title: "Gladiator", year: 2000, youtubeId: "owK1qxDselE" }
];

const highRatingMovies = [
  { id: 11, title: "The Shawshank Redemption", year: 1994, youtubeId: "6hB3S9bIaco", rating: 9.3 },
  { id: 12, title: "The Godfather", year: 1972, youtubeId: "sY1S34973zA", rating: 9.2 },
  { id: 13, title: "The Godfather Part II", year: 1974, youtubeId: "9O1Iy9od7-A", rating: 9.0 },
  { id: 14, title: "The Lord of the Rings: Fellowship of the Ring", year: 2001, youtubeId: "V75dMMIW2B4", rating: 8.8 },
  { id: 15, title: "The Lord of the Rings: The Two Towers", year: 2002, youtubeId: "LbfMDwc4azU", rating: 8.8 },
  { id: 16, title: "The Lord of the Rings: Return of the King", year: 2003, youtubeId: "r5X-hFf6Bwo", rating: 9.0 },
  { id: 17, title: "Star Wars: A New Hope", year: 1977, youtubeId: "vZ734NWnAHA", rating: 8.6 },
  { id: 18, title: "The Empire Strikes Back", year: 1980, youtubeId: "JNwNXF9Y6kY", rating: 8.7 },
  { id: 19, title: "Fight Club", year: 1999, youtubeId: "SUXWAEX2jlg", rating: 8.8 },
  { id: 20, title: "Spirited Away", year: 2001, youtubeId: "ByXuk9QqQkk", rating: 8.6 }
];

// Combine both lists for API lookups / selection
const allMovies = [...popularMovies, ...highRatingMovies];

// In-memory reviews (they reset when the server restarts)
let reviews = [];

/* -------------------- API -------------------- */

// Get both rows at once
app.get("/api/rows", (req, res) => {
  res.json({
    popular: popularMovies,
    highRating: highRatingMovies
  });
});

// Get one movie by id (handy)
app.get("/api/movies/:id", (req, res) => {
  const id = Number(req.params.id);
  const movie = allMovies.find((m) => m.id === id);
  if (!movie) return res.status(404).json({ error: "Movie not found" });
  res.json(movie);
});

// Reviews for a movie
app.get("/api/reviews", (req, res) => {
  const movieId = Number(req.query.movieId);
  if (!movieId) return res.json([]);
  res.json(reviews.filter((r) => r.movieId === movieId));
});

// Add a review
app.post("/api/reviews", (req, res) => {
  const { movieId, name, text } = req.body || {};
  if (!movieId || !text) {
    return res.status(400).json({ error: "movieId and text required" });
  }

  const review = {
    id: Date.now(),
    movieId: Number(movieId),
    name: (name && String(name).trim()) || "Anonymous",
    text: String(text).trim().slice(0, 200),
    createdAt: new Date().toISOString()
  };

  reviews.unshift(review);
  res.status(201).json(review);
});

/* -------------------- Page -------------------- */

app.get("/", (req, res) => {
  res.type("html").send(`<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Movie Rows</title>
  <style>
    body { font-family: Arial, sans-serif; margin:0; background:#f4f4f4; }
    header { background:#222; color:#fff; padding:12px; }
    header h1 { margin:0; font-size:18px; }

    .wrap { padding:12px; }
    .rowTitle { margin:14px 0 8px; font-size:14px; }
    .muted { color:#666; font-size:12px; }

    /* Two horizontal scroll rows */
    .movieRow {
      display:flex;
      gap:10px;
      overflow-x:auto;
      padding: 6px 2px 10px;
    }
    .movieRow::-webkit-scrollbar { height: 6px; }
    .movieRow::-webkit-scrollbar-thumb { background:#ccc; border-radius:3px; }

    .card {
      min-width: 180px;
      background:#fff;
      border:1px solid #ccc;
      border-radius:8px;
      padding:10px;
      cursor:pointer;
      flex-shrink:0;
    }
    .card.active { border-color:#222; }
    .card .title { font-weight:bold; }
    .card .meta { font-size:12px; color:#666; margin-top:4px; }

    .layout { display:grid; gap:12px; margin-top:12px; }

    .panel {
      background:#fff;
      border:1px solid #ccc;
      border-radius:8px;
      padding:10px;
    }

    .videoWrap { position:relative; padding-top:56.25%; margin:10px 0; border:1px solid #ddd; border-radius:8px; overflow:hidden; }
    .videoWrap iframe { position:absolute; inset:0; width:100%; height:100%; border:0; }

    textarea { width:100%; padding:10px; border:1px solid #ccc; border-radius:8px; resize:vertical; min-height:70px; }
    input[type="text"] { width:100%; padding:10px; border:1px solid #ccc; border-radius:8px; }
    button { padding:10px; border:1px solid #222; background:#222; color:#fff; border-radius:8px; cursor:pointer; }

    ul { padding-left:18px; }

    /* Desktop: rows on top, details below in 2 columns */
    @media (min-width: 900px) {
      .layout { grid-template-columns: 1.2fr 0.8fr; align-items:start; }
      .panel { position: sticky; top: 12px; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Movie Rows</h1>
    <div class="muted">Two rows: Popular + High Rating. Click a movie, watch trailer, leave a review.</div>
  </header>

  <div class="wrap">
    <div id="root"></div>
  </div>

  <!-- React (no build step) -->
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/babel-standalone@6/babel.min.js"></script>

  <script type="text/babel">
    const { useEffect, useState } = React;

    function App() {
      const [rows, setRows] = useState({ popular: [], highRating: [] });
      const [selected, setSelected] = useState(null);
      const [reviews, setReviews] = useState([]);
      const [name, setName] = useState("");
      const [text, setText] = useState("");

      // Load both rows
      useEffect(() => {
        fetch("/api/rows")
          .then(r => r.json())
          .then(data => {
            setRows(data);
            if (data.popular && data.popular.length) {
              setSelected(data.popular[0]);
            } else if (data.highRating && data.highRating.length) {
              setSelected(data.highRating[0]);
            }
          });
      }, []);

      // Load reviews when selection changes
      useEffect(() => {
        if (!selected) return;
        fetch("/api/reviews?movieId=" + selected.id)
          .then(r => r.json())
          .then(setReviews);
      }, [selected]);

      function postReview(e) {
        e.preventDefault();
        if (!selected) return;
        if (!text.trim()) return;

        fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            movieId: selected.id,
            name: name,
            text: text
          })
        })
          .then(r => r.json())
          .then((newReview) => {
            setReviews(prev => [newReview, ...prev]);
            setText("");
          });
      }

      function MovieRow({ title, items }) {
        return (
          <div>
            <div className="rowTitle">{title}</div>
            <div className="movieRow">
              {items.map(m => (
                <div
                  key={m.id}
                  className={"card " + (selected && selected.id === m.id ? "active" : "")}
                  onClick={() => setSelected(m)}
                >
                  <div className="title">{m.title}</div>
                  <div className="meta">{m.year}{m.rating ? " • " + m.rating : ""}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div>
          <MovieRow title="Popular Movies" items={rows.popular} />
          <MovieRow title="High Rating Movies" items={rows.highRating} />

          <div className="layout">
            <div className="panel">
              {!selected ? (
                <p>Select a movie.</p>
              ) : (
                <>
                  <h2 style={{ margin: "0 0 6px" }}>
                    {selected.title} <span className="muted">({selected.year})</span>
                  </h2>

                  <div className="videoWrap">
                    <iframe
                      title="Trailer"
                      src={"https://www.youtube.com/embed/" + selected.youtubeId}
                      allowFullScreen
                    />
                  </div>

                  <h3 style={{ margin: "10px 0 6px" }}>Add a review</h3>
                  <form onSubmit={postReview} style={{ display: "grid", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Name (optional)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <textarea
                      placeholder="Write something short..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                    ></textarea>
                    <button type="submit">Post</button>
                  </form>
                </>
              )}
            </div>

            <div className="panel">
              <h3 style={{ margin: "0 0 6px" }}>Recent reviews</h3>
              {!selected ? (
                <p className="muted">No movie selected.</p>
              ) : reviews.length === 0 ? (
                <p className="muted">No reviews yet.</p>
              ) : (
                <ul>
                  {reviews.slice(0, 8).map(r => (
                    <li key={r.id}>
                      <strong>{r.name}</strong>: {r.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      );
    }

    ReactDOM.createRoot(document.getElementById("root")).render(<App />);
  </script>
</body>
</html>`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Running on http://localhost:" + PORT);
});
