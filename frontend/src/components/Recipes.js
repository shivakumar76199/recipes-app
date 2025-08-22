import React from "react";

class Recipes extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      recipes: [],
      cuisine: "",
      minRating: "",
      sortBy: "",
      page: 1,
      limit: 5,
      totalRecipes: 0
    };
  }

  fetchRecipes = () => {
    const { page, limit, cuisine, minRating, sortBy } = this.state;
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("limit", limit);
    if (cuisine) params.append("cuisine", cuisine);
    if (minRating) params.append("minRating", minRating);
    if (sortBy) params.append("sortBy", sortBy);

    fetch(`http://localhost:5000/recipes?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        // Check if data has 'data' field, otherwise fallback
        let recipesArray = [];
        let total = 0;

        if (Array.isArray(data)) {
          recipesArray = data;
          total = data.length;
        } else if (data && Array.isArray(data.data)) {
          recipesArray = data.data;
          total = data.total || data.data.length;
        }

        this.setState({
          recipes: recipesArray,
          totalRecipes: total
        });
      })
      .catch(err => {
        console.log("Error fetching recipes:", err);
        this.setState({ recipes: [], totalRecipes: 0 });
      });
  };

  componentDidMount() {
    this.fetchRecipes();
  }

  handleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleFilter = () => {
    this.setState({ page: 1 }, this.fetchRecipes);
  };

  handleNextPage = () => {
    const { page, totalRecipes, limit } = this.state;
    if (page * limit < totalRecipes) {
      this.setState({ page: page + 1 }, this.fetchRecipes);
    }
  };

  handlePrevPage = () => {
    const { page } = this.state;
    if (page > 1) {
      this.setState({ page: page - 1 }, this.fetchRecipes);
    }
  };

  render() {
    const { recipes, cuisine, minRating, sortBy, page, limit, totalRecipes } = this.state;

    return (
      <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
        <h1>Recipes List</h1>

        {/* Filters */}
        <div style={{ marginBottom: "20px" }}>
          <input
            name="cuisine"
            placeholder="Cuisine"
            value={cuisine}
            onChange={this.handleChange}
            style={{ marginRight: "10px" }}
          />
          <input
            name="minRating"
            placeholder="Min Rating"
            value={minRating}
            onChange={this.handleChange}
            style={{ marginRight: "10px" }}
          />
          <select
            name="sortBy"
            value={sortBy}
            onChange={this.handleChange}
            style={{ marginRight: "10px" }}
          >
            <option value="">Sort By</option>
            <option value="rating">Rating</option>
            <option value="prep_time">Prep Time</option>
            <option value="total_time">Total Time</option>
          </select>
          <button onClick={this.handleFilter}>Apply Filters</button>
        </div>

        {/* Recipes List */}
        {(!recipes || recipes.length === 0) ? (
          <p>No recipes found...</p>
        ) : (
          <ul>
            {recipes.map(recipe => (
              <li key={recipe.id}>
                <strong>{recipe.title}</strong> - {recipe.cuisine || "Unknown"} - Rating: {recipe.rating || "N/A"} - Prep: {recipe.prep_time || "N/A"} mins - Total: {recipe.total_time || "N/A"} mins
              </li>
            ))}
          </ul>
        )}

        {/* Pagination */}
        <div style={{ marginTop: "20px" }}>
          <button onClick={this.handlePrevPage} disabled={page === 1}>
            Previous
          </button>
          <span style={{ margin: "0 10px" }}>Page {page}</span>
          <button onClick={this.handleNextPage} disabled={page * limit >= totalRecipes}>
            Next
          </button>
        </div>
      </div>
    );
  }
}

export default Recipes;
