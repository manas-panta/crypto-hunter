import React, { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import { CircularProgress, createTheme, ThemeProvider, Box, Button } from "@mui/material";
import { CryptoState } from "../CryptoContext";
import { HistoricalChart } from "../config/api";
import { chartDays } from "../config/data";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const CoinInfo = ({ coin }) => {
  const [historicData, setHistoricData] = useState([]);
  const [days, setDays] = useState(1);
  const [loading, setLoading] = useState(true);
  const { currency } = CryptoState();

  useEffect(() => {
    if (!coin?.id) return;

    const source = axios.CancelToken.source(); // for canceling request
    const fetchHistoricData = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(HistoricalChart(coin.id, days, currency), {
          cancelToken: source.token,
        });
        setHistoricData(data.prices);
      } catch (error) {
        if (axios.isCancel(error)) {
          console.log("Previous request canceled");
        } else {
          console.error("Error fetching historical data:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchHistoricData();

    // Cleanup: cancel request if component unmounts or coin changes
    return () => source.cancel();
  }, [coin, days, currency]);

  const darkTheme = createTheme({
    palette: { primary: { main: "#fff" }, mode: "dark" },
  });

  return (
    <ThemeProvider theme={darkTheme}>
      <Box
        sx={{
          width: "75%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 5,
          padding: 5,
        }}
      >
        {loading || !historicData.length ? (
          <CircularProgress style={{ color: "gold" }} size={250} thickness={1} />
        ) : (
          <>
            {/* Chart */}
            <Line
              data={{
                labels: historicData.map((coin) => {
                  const date = new Date(coin[0]);
                  const time =
                    date.getHours() > 12
                      ? `${date.getHours() - 12}:${date.getMinutes()} PM`
                      : `${date.getHours()}:${date.getMinutes()} AM`;
                  return days === 1 ? time : date.toLocaleDateString();
                }),
                datasets: [
                  {
                    data: historicData.map((coin) => coin[1]),
                    label: `Price (Past ${days} Days) in ${currency}`,
                    borderColor: "#EEBC1D",
                    backgroundColor: "rgba(238,188,29,0.2)",
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { display: true } },
                elements: { point: { radius: 1 } },
              }}
            />

            {/* Day Selector Buttons */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-around",
                width: "100%",
                marginTop: 3,
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              {chartDays.map((day) => (
                <Button
                  key={day.value}
                  onClick={() => setDays(day.value)}
                  sx={{
                    border: "1px solid gold",
                    color: day.value === days ? "black" : "gold",
                    backgroundColor: day.value === days ? "gold" : "transparent",
                    fontWeight: day.value === days ? 700 : 500,
                    "&:hover": { backgroundColor: "gold", color: "black" },
                  }}
                >
                  {day.label}
                </Button>
              ))}
            </Box>
          </>
        )}
      </Box>
    </ThemeProvider>
  );
};

export default CoinInfo;
