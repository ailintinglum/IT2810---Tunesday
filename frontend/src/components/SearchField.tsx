import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";

//This function returns a searchfield component that looks like a searchglass. when you click on it, the searchfield appears.
export default function SearchField() {
	const [isOpen, setIsOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const navigate = useNavigate();

	const handleSearch = () => {
		if (searchQuery.trim()) {
			// Navigate to search results page with query parameter
			navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
			setIsOpen(false);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			handleSearch();
		} else if (e.key === "Escape") {
			setIsOpen(false);
			setSearchQuery("");
		}
	};

	const handleClose = () => {
		setIsOpen(false);
		setSearchQuery("");
	};

	return (
		<div className="flex items-center mr-4">
			{/*If the searchfield is closed, it looks like this. 
			It imports the Search icon from the Lucide-React library.*/}
			{isOpen === false && (
				<button
					onClick={() => setIsOpen(true)}
					className="mr-1 -mt-13 text-[#FFF6DF] hover:text-[#FF7C2B]"
				>
					<Search size={29} />
				</button>
			)}

			{/*if searchfield is open, it looks like this. 
			It imports the Search and X icons from the lucide-react Library*/}
			{isOpen === true && (
				<div className="flex items-center">
					<input
						type="text"
						placeholder="Search for songs..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						onKeyDown={handleKeyDown}
						autoFocus
						className="w-80 bg-[#FFF6DF] text-black px-3 py-2 rounded-full text-sm -mt-10"
					/>
					<button
						type="button"
						onClick={handleSearch}
						disabled={!searchQuery.trim()}
						className="ml-2 text-[#FFF6DF] hover:text-[#FF7C2B] disabled:text-gray-500 disabled:cursor-not-allowed -mt-20"
						title="Search"
					>
						<Search size={20} />
					</button>
					<button
						type="button"
						onClick={handleClose}
						className="ml-2 text-[#FFF6DF] hover:text-[#FF7C2B] -mt-20 mr-0"
						title="Close"
					>
						<X size={24} />
					</button>
				</div>
			)}
		</div>
	);
}
