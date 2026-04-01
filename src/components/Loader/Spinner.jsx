import Loader from "../../assets/spinner.svg";
import "./Spinner.css";

const Spinner = () => {
  return (
    <div className="spinner-container">
      <div className="spinner">
        <img src={Loader} alt="Loading..." />
      </div>
    </div>
  );
};
export default Spinner;
