import { useNavigate } from "react-router-dom";

export default function StatsPageButton() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate("/stats")}
      aria-label="View stats"
      className="flex flex-col items-center group text-[#FFF6DF] mr-2 "
    >
      <span className="grid place-items-center h-14 w-14 text-[#FFF6DF] group-hover:text-[#FF7C2B] cursor-pointer">
        <div className="flex items-end justify-center gap-[4px]">
          <span
            className="block bg-current rounded-[2px] transition-colors duration-150"
            style={{ width: "6px", height: "20px" }}
          />
          <span
            className="block bg-current rounded-[2px] transition-colors duration-150"
            style={{ width: "6px", height: "34px" }}
          />
          <span
            className="block bg-current rounded-[2px] transition-colors duration-150"
            style={{ width: "6px", height: "22px" }}
          />
        </div>
      </span>
    </button>
  );
}
