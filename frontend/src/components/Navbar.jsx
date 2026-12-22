import CloseIcon from "@mui/icons-material/Close";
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
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { label: "Home", href: "/", hash: "" },
    { label: "Properties", href: "/properties", hash: "" },
    { label: "About", href: "/", hash: "about" },
    { label: "Contact", href: "/", hash: "contact" },
  ];

  const handleNavClick = (event, link) => {
    setOpen(false);
    if (!link.hash) return;

    event.preventDefault();
    const scrollToTarget = () => {
      const target = document.getElementById(link.hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    };

    if (location.pathname === "/") {
      scrollToTarget();
    } else {
      navigate(`/#${link.hash}`);
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <AppBar position="sticky" className="navbar" elevation={0} component="header">
        <Toolbar className="nav-toolbar">
          <Typography
            className="logo"
            component={Link}
            to="/"
            aria-label="EstateHub Home"
          >
            Estate<span>Hub.</span>
          </Typography>

          <Box component="nav" className="nav-links" aria-label="Main navigation">
            {links.map((link) => {
              const isCurrent =
                !link.hash && location.pathname === link.href;
              return (
                <Link
                  key={link.label}
                  to={link.hash ? `/#${link.hash}` : link.href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, link)}
                >
                  {link.label}
                </Link>
              );
            })}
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
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
          >
            <MenuIcon />
          </IconButton>

          <Drawer
            id="mobile-nav-drawer"
            anchor="right"
            open={open}
            onClose={() => setOpen(false)}
          >
            <Box
              sx={{ width: 270, p: 1 }}
              role="navigation"
              aria-label="Mobile navigation"
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  px: 1.5,
                  py: 1,
                }}
              >
                <Typography className="logo" sx={{ fontSize: "22px !important" }}>
                  Estate<span>Hub.</span>
                </Typography>
                <IconButton
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <CloseIcon />
                </IconButton>
              </Box>

              <List>
                {links.map((link) => (
                  <ListItem key={link.label} disablePadding>
                    <ListItemButton
                      component={Link}
                      to={link.hash ? `/#${link.hash}` : link.href}
                      onClick={(e) => handleNavClick(e, link)}
                    >
                      <ListItemText primary={link.label} />
                    </ListItemButton>
                  </ListItem>
                ))}
                <ListItem sx={{ pt: 2 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    className="nav-button"
                    component={Link}
                    to="/properties"
                    onClick={() => setOpen(false)}
                  >
                    Explore Properties
                  </Button>
                </ListItem>
              </List>
            </Box>
          </Drawer>
        </Toolbar>
      </AppBar>
    </>
  );
}
