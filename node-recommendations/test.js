const express = require("express");
const rec = require("./rec.js");

const app = express();
const PORT = 4000;

let params = ["cs", "cpp"];

app.get("/recommendations", async (req, res) => {
  const DO = async (req, res) => {
    try {
      const data = await rec.GetUsersArray(params);
      if (data.status !== "ok") {
        return res
          .status(500)
          .json({ status: "error", message: "PHP API error" });
      }

      console.log(data);

      res.json({ status: "ok", data });
    } catch (err) {
      console.error(err);
    }
  };
});

/*app.listen(PORT, () => {
  console.log(`Recommendation service running on http://localhost:${PORT}`);
});
*/
