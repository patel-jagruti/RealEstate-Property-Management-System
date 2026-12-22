
import MenuIcon from "@mui/icons-material/Menu";
import {
    AppBar,
    Box,
    Button,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Toolbar,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const links = [
    { label: "Home", href: "/" },
    { label: "Properties", href: "/properties" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <AppBar position="sticky" className="navbar" elevation={0}>
      <Toolbar className="nav-toolbar">

        <Typography
          className="logo"
          component={Link}
          to="/"
        >
          Estate<span>Hub.</span>
        </Typography>

        <Box className="nav-links">
          {links.map((link) => (
            <Link key={link.label} to={link.href}>
              {link.label}
            </Link>
          ))}
        </Box>

        <Button
          variant="contained"
          className="nav-button"
          component={Link}
          to="/properties"
        >
          Explore Properties
        </Button>

        <IconButton
          className="mobile-menu"
          onClick={() => setOpen(true)}
          aria-label="Open navigation menu"
        >
          <MenuIcon />
        </IconButton>

        <Drawer
          anchor="right"
          open={open}
          onClose={() => setOpen(false)}
        >
          <Box sx={{ width: 260 }} role="presentation">
            <List>
              {links.map((link) => (
                <ListItem key={link.label} disablePadding>
                  <ListItemButton
                    component={Link}
                    to={link.href}
                    onClick={() => setOpen(false)}
                  >
                    <ListItemText primary={link.label} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>

      </Toolbar>
    </AppBar>
  );
}
