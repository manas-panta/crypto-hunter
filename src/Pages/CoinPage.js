import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { CryptoState } from "../CryptoContext";
import axios from "axios";
import { SingleCoin } from "../config/api";
import { LinearProgress, Typography, Box, ThemeProvider, createTheme } from "@mui/material";
import CoinInfo from "../components/CoinInfo";
import { numberWithCommas } from "../components/Banner/Carousel";

const CoinPage = () => {
  const { id } = useParams();
  const [coin, setCoin] = useState();
  const { currency, symbol } = CryptoState();

  useEffect(() => {
    const controller = new AbortController();

    const fetchCoin = async () => {
      try {
        const { data } = await axios.get(SingleCoin(id), { signal: controller.signal });
        setCoin(data);
      } catch (error) {
        if (error.name === "CanceledError") console.log("Request canceled");
        else console.error(error);
      }
    };

    fetchCoin();
    return () => controller.abort();
  }, [id, currency]);

  if (!coin) return <LinearProgress sx={{ backgroundColor: "gold", height: 5 }} />;

  const shortDescription = coin?.description?.en?.split(". ").slice(0, 3).join(". ") + ".";

  const theme = createTheme({ typography: { fontFamily: "Montserrat, Arial, sans-serif" } });

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, p: 2 }}>
        <Box
          sx={{
            width: { xs: "100%", md: "30%" },
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRight: { md: "2px solid grey", xs: "none" },
            pr: { md: 3 },
          }}
        >
          <img src={coin?.image?.large} alt={coin?.name} height={200} style={{ marginBottom: 20 }} />

          <Typography variant="h3" sx={{ fontWeight: "bold", mb: 2, textAlign: "center" }}>
            {coin?.name}
          </Typography>

          <Typography
            variant="subtitle1"
            sx={{ width: "100%", p: 2, textAlign: "justify" }}
            dangerouslySetInnerHTML={{ __html: shortDescription }}
          />

          <Box sx={{ mt: 3, width: "100%" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: "bold" }}>Rank:</Typography>
              <Typography variant="h6">{coin?.market_cap_rank}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: "bold" }}>Current Price:</Typography>
              <Typography variant="h6">
                {symbol} {numberWithCommas(coin?.market_data?.current_price[currency.toLowerCase()])}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: "bold" }}>Market Cap:</Typography>
              <Typography variant="h6">
                {symbol}{" "}
                {numberWithCommas(coin?.market_data?.market_cap[currency.toLowerCase()].toString().slice(0, -6))} M
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ flex: 1, ml: { md: 3 }, mt: { xs: 5, md: 0 }, width: "100%" }}>
          <CoinInfo coin={coin} />
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default CoinPage;
