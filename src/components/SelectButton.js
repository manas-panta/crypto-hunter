import React from "react";
import { Button } from "@mui/material";

const SelectButton = ({ children, selected, onClick }) => {
  return (
    <Button
      onClick={onClick}
      variant={selected ? "contained" : "outlined"}
      sx={{
        border: "1px solid gold",
        color: selected ? "black" : "gold",
        backgroundColor: selected ? "gold" : "transparent",
        fontFamily: "Montserrat",
        fontWeight: selected ? 700 : 500,
        borderRadius: 2,
        px: 3,
        py: 1,
        "&:hover": {
          backgroundColor: "gold",
          color: "black",
        },
        textTransform: "none",
      }}
    >
      {children}
    </Button>
  );
};

export default SelectButton;
