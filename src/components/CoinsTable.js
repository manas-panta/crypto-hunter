import React, { useEffect, useState } from "react";
import { CoinList } from "../config/api";
import axios from "axios";
import { CryptoState } from "../CryptoContext";
import {
  Container,
  createTheme,
  LinearProgress,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ThemeProvider,
  Typography,
  Box,
} from "@mui/material";
import { numberWithCommas } from "./Banner/Carousel";
import { useNavigate } from "react-router-dom";

const CoinsTable = () => {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const navigate = useNavigate();
  const { currency, symbol } = CryptoState();

  useEffect(() => {
    const controller = new AbortController();
    const fetchCoins = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(CoinList(currency), { signal: controller.signal });
        setCoins(data);
      } catch (error) {
        if (error.name === "CanceledError") console.log("Request canceled");
        else console.error(error);
      }
      setLoading(false);
    };

    fetchCoins();
    return () => controller.abort();
  }, [currency]);

  const darkTheme = createTheme({
    palette: { mode: "dark", primary: { main: "#fff" } },
    typography: { fontFamily: "Montserrat, Arial, sans-serif" },
  });

  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const itemsPerPage = 10;
  const displayedCoins = filteredCoins.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const pageCount = Math.ceil(filteredCoins.length / itemsPerPage);

  return (
    <ThemeProvider theme={darkTheme}>
      <Container sx={{ textAlign: "center" }}>
        <Typography variant="h4" sx={{ m: 2 }}>
          Cryptocurrency Prices by Market Cap
        </Typography>

        <TextField
          label="Search For a Crypto Currency..."
          variant="outlined"
          sx={{ mb: 2, width: "100%" }}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // reset page on search
          }}
        />

        <TableContainer>
          {loading ? (
            <LinearProgress sx={{ backgroundColor: "gold" }} />
          ) : (
            <Table>
              <TableHead sx={{ backgroundColor: "#EEBC1D" }}>
                <TableRow>
                  {["Coin", "Price", "24h Change", "Market Cap"].map((head) => (
                    <TableCell
                      key={head}
                      align={head === "Coin" ? "left" : "right"}
                      sx={{ color: "black", fontWeight: "700" }}
                    >
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {displayedCoins.map((row) => {
                  const profit = row.price_change_percentage_24h > 0;
                  return (
                    <TableRow
                      key={row.name}
                      onClick={() => navigate(`/coins/${row.id}`)}
                      sx={{
                        cursor: "pointer",
                        backgroundColor: "#16171a",
                        "&:hover": { backgroundColor: "#131111" },
                      }}
                    >
                      <TableCell component="th" scope="row" sx={{ display: "flex", gap: 2 }}>
                        <img src={row?.image} alt={row.name} height="50" style={{ marginBottom: 10 }} />
                        <Box sx={{ display: "flex", flexDirection: "column" }}>
                          <Typography sx={{ textTransform: "uppercase", fontSize: 22 }}>
                            {row.symbol}
                          </Typography>
                          <Typography sx={{ color: "darkgrey" }}>{row.name}</Typography>
                        </Box>
                      </TableCell>

                      <TableCell align="right">
                        {symbol} {numberWithCommas(row.current_price.toFixed(2))}
                      </TableCell>

                      <TableCell align="right" sx={{ color: profit ? "rgb(14,203,129)" : "red", fontWeight: 500 }}>
                        {profit && "+"}
                        {row.price_change_percentage_24h.toFixed(2)}%
                      </TableCell>

                      <TableCell align="right">
                        {symbol} {numberWithCommas(row.market_cap.toString().slice(0, -6))} M
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        <Pagination
          sx={{ py: 3, display: "flex", justifyContent: "center" }}
          onChange={(_, value) => {
            setPage(value);
            window.scroll(0, 450);
          }}
          count={pageCount}
          color="primary"
        />
      </Container>
    </ThemeProvider>
  );
};

export default CoinsTable;
