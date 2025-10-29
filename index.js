import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

// Server
const app = express();
const port = 3000;
// Database
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "postgres",
  password: "Kukua.12",
  port: 4000
});

db.connect();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));


async function checkCountries() {
  let countries = []; // define it at the top so it's visible everywhere

  try {
    // Get the countries from the database
    const result = await db.query("SELECT country_code FROM visited_countries");
    
    // Get only the country codes
    countries = result.rows.map(row => row.country_code);

  } catch (err) {
    console.error("Error loading countries:", err);
  }
  // Return them so another function can use them
  return countries;
};


//Getting the home page 
app.get("/", async (req, res) => {
   const countries = await checkVisisted();
  res.render("index.ejs", { countries: countries, total: countries.length });
  
});

//  POSTING A NEW COUNTRY
app.post("/add", async(req,res) => {
  try {
    const newInput = req.body['country'];
    console.log(newInput);
    const result = await db.query("SELECT country_code FROM countries WHERE country_name = $1", [newInput]);
    
    const countryCode = result.rows.country_code;
    try {
      await db.query("INSERT INTO visited_countries (country_code) VALUES($1)", [countryCode]);
      res.redirect("/");

    } catch (err) { 
      console.log(err);
      res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        error: "Country has already been added, try again.",
      });
    }
  
  } catch (error) {
    console.error( err);
    const countries = await checkCountries();
    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      error: "Country name does not exist, try again.",
    }); 
}});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});