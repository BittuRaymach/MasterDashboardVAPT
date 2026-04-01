import { Provider } from "react-redux";
import Routing from "./routes";
import store from "./app/store";
import Preloader from "./components/Loader/Preloader";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Suspense, useEffect } from "react";
import { AuthProvider } from "./Context/AuthContext";

function App() {

  // useEffect(() => {
  //   function normalizeScale() {
  //     const scale = 1 / window.devicePixelRatio;
  //     const wrapper = document.getElementById("dashboard-wrapper");
  //     if (wrapper) {
  //       wrapper.style.transform = `scale(${scale})`;
  //       wrapper.style.transformOrigin = "top left";
  //       wrapper.style.width = `${100 * window.devicePixelRatio}%`;
  //       wrapper.style.height = `${100 * window.devicePixelRatio}%`;
  //     }
  //   }
  //   normalizeScale();
  //   window.addEventListener("resize", normalizeScale);
  //   return () => {
  //     window.removeEventListener("resize", normalizeScale);
  //   };
  // }, []);

  // Using platforms approach to handle scaling on different:
  // useEffect(() => {
  //   function normalizeScale() {
  //     const wrapper = document.getElementById("dashboard-wrapper");
  //     if (!wrapper) return;

  //     const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  //     const dpr = window.devicePixelRatio;

  //     if (isMac && dpr > 1) {
  //       wrapper.style.transform = 'none';
  //       wrapper.style.width = '100%';
  //       wrapper.style.height = '100%';
  //     } else {
  //       const scale = 1 / dpr;
  //       wrapper.style.transform = `scale(${scale})`;
  //       wrapper.style.transformOrigin = "top left";
  //       wrapper.style.width = `${100 * dpr}%`;
  //       wrapper.style.height = `${100 * dpr}%`;
  //     }
  //   }

  //   normalizeScale();
  //   window.addEventListener("resize", normalizeScale);

  //   return () => {
  //     window.removeEventListener("resize", normalizeScale);
  //   };
  // }, []);


  useEffect(() => {
    function normalizeScale() {
      const wrapper = document.getElementById("dashboard-wrapper");
      if (wrapper) {
        const dpr = window.devicePixelRatio;
        if (dpr > 1) {
          wrapper.style.transform = 'none';
          wrapper.style.width = '100%';
          wrapper.style.height = '100%';
        } else {
          const scale = 1 / dpr;
          wrapper.style.transform = `scale(${scale})`;
          wrapper.style.transformOrigin = "top left";
          wrapper.style.width = `${100 * dpr}%`;
          wrapper.style.height = `${100 * dpr}%`;
        }
      }
    }
    normalizeScale();
    window.addEventListener("resize", normalizeScale);
    return () => {
      window.removeEventListener("resize", normalizeScale);
    };
  }, []);

  return (
    <Suspense fallback={<Preloader />}>
      <div id="dashboard-wrapper" className="app">
        <Provider store={store}>
          <AuthProvider>
            <Routing />
          </AuthProvider>
          <ToastContainer />
        </Provider>
      </div>
    </Suspense>
  );
}
export default App;