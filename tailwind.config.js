const withMT = require("@material-tailwind/react/utils/withMT");

module.exports = withMT({
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
      },
      colors: {
        primary: "#e53935",
        secondary: "#1e88e5",
        plasma: "#7b1fa2",
      },
    },
  },
  plugins: [],
});
