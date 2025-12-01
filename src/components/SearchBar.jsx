const SearchBar = ({ searchTerm, setSearchTerm }) => (
  <input
    type="text"
    placeholder="Search notes..."
    value={searchTerm}
    onChange={e => setSearchTerm(e.target.value)}
    style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ccc', borderRadius: '4px' }}
  />
);

export default SearchBar;