"use client";

import shellStyles from "@/components/site-shell.module.css";
import uiStyles from "@/components/ui.module.css";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type { ListResponse, Profil, TautanTerkait } from "@/lib/types";

export function SiteHeader() {
  const pathname = usePathname();
  const [name, setName] = useState("Organisasi");
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  const informationActive = ["/agenda", "/berita", "/kontak"].some(isActive);
  const openDropdownOnHover = (event: MouseEvent<HTMLDetailsElement>) => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      event.currentTarget.open = true;
    }
  };
  const closeDropdownOnMouseLeave = (event: MouseEvent<HTMLDetailsElement>) => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      event.currentTarget.open = false;
    }
  };

  useEffect(() => {
    let active = true;
    apiGet<Profil>("profil/")
      .then((profile) => {
        if (active && profile.nama_singkat) setName(profile.nama_singkat);
        else if (active && profile.nama) setName(profile.nama);
      })
      .catch((reason: unknown) => {
        if (active) {
          setName("Organisasi");
          setProfileError(messageFromError(reason));
        }
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className={shellStyles["site-header"]}>
      <div className={shellStyles["header-inner"]}>
        <Link className={shellStyles["brand"]} href="/" aria-label={`${name}, beranda`}>
          <Image
            src="/muhammadiyah.svg"
            alt="Logo Muhammadiyah"
            width={48}
            height={48}
          />
          <span className={shellStyles["brand-copy"]} title={profileError ?? undefined}>
            <strong>{name}</strong>
            <small>
              {profileLoading
                ? "Memuat informasi…"
                : profileError
                  ? "Data organisasi belum tersedia"
                  : "Informasi dan layanan"}
            </small>
          </span>
        </Link>
        <button
          className={shellStyles["menu-toggle"]}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "Tutup navigasi" : "Buka navigasi"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav
          className={`${shellStyles["primary-navigation"]}${menuOpen ? ` ${shellStyles["is-open"]}` : ""}`}
          id="primary-navigation"
          aria-label="Navigasi utama"
        >
          <Link
            className={`${shellStyles["nav-link"]}${isActive("/") ? ` ${shellStyles["is-active"]}` : ""}`}
            href="/"
            aria-current={isActive("/") ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            HOME
          </Link>
          <Link
            className={`${shellStyles["nav-link"]}${isActive("/profil") ? ` ${shellStyles["is-active"]}` : ""}`}
            href="/profil"
            aria-current={isActive("/profil") ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            PROFILE
          </Link>
          <details
            className={`${shellStyles["nav-group"]}${pathname.startsWith("/layanan") ? ` ${shellStyles["nav-group-active"]}` : ""}`}
            onMouseEnter={openDropdownOnHover}
            onMouseLeave={closeDropdownOnMouseLeave}
          >
            <summary>
              MODEL PEMBELAJARAN <span aria-hidden="true">▼</span>
            </summary>
            <div className={shellStyles["nav-group-menu"]}>
              <Link
                className={`${shellStyles["nav-link"]}${isActive("/layanan") ? ` ${shellStyles["is-active"]}` : ""}`}
                href="/layanan"
                aria-current={isActive("/layanan") ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Layanan
              </Link>
              <Link
                className={shellStyles["nav-link"]}
                href="/#program"
                onClick={() => setMenuOpen(false)}
              >
                Program
              </Link>
            </div>
          </details>
          <details
            className={`${shellStyles["nav-group"]}${informationActive ? ` ${shellStyles["nav-group-active"]}` : ""}`}
            onMouseEnter={openDropdownOnHover}
            onMouseLeave={closeDropdownOnMouseLeave}
          >
            <summary>
              INFORMASI <span aria-hidden="true">▼</span>
            </summary>
            <div className={shellStyles["nav-group-menu"]}>
              <Link
                className={`${shellStyles["nav-link"]}${isActive("/agenda") ? ` ${shellStyles["is-active"]}` : ""}`}
                href="/agenda"
                aria-current={isActive("/agenda") ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Agenda
              </Link>
              <Link
                className={`${shellStyles["nav-link"]}${isActive("/berita") ? ` ${shellStyles["is-active"]}` : ""}`}
                href="/berita"
                aria-current={isActive("/berita") ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Berita
              </Link>
              <Link
                className={`${shellStyles["nav-link"]}${isActive("/kontak") ? ` ${shellStyles["is-active"]}` : ""}`}
                href="/kontak"
                aria-current={isActive("/kontak") ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Kontak
              </Link>
            </div>
          </details>
          <Link
            className={`${shellStyles["nav-link"]} ${shellStyles["nav-ppdb"]}${isActive("/ppdb") ? ` ${shellStyles["is-active"]}` : ""}`}
            href="/ppdb"
            aria-current={isActive("/ppdb") ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            PPDB
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profil | null>(null);
  const [links, setLinks] = useState<TautanTerkait[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Profil>("profil/"),
      apiGet<ListResponse<TautanTerkait>>("tautan/"),
    ])
      .then(([nextProfile, nextLinks]) => {
        if (!active) return;
        setProfile(nextProfile);
        setLinks(listItems(nextLinks));
      })
      .catch((reason: unknown) => {
        if (active) setError(messageFromError(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {pathname === "/" ? (
        <section className={shellStyles["staff-access"]} aria-labelledby="staff-access-title">
          <div className={shellStyles["staff-access-copy"]}>
            <p className={`${uiStyles["eyebrow"]} ${shellStyles["footer-eyebrow"]}`}>Area staf</p>
            <h2 id="staff-access-title">Mengelola informasi sekolah?</h2>
            <p>Staf dapat masuk untuk mengelola berita dan pesan yang diterima.</p>
          </div>
          <Link className={shellStyles["staff-access-link"]} href="/masuk">
            Masuk staf <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : null}
      <footer className={shellStyles["site-footer"]}>
      <div className={shellStyles["footer-main"]}>
        <div className={shellStyles["footer-identity"]}>
          <p className={`${uiStyles["eyebrow"]} ${shellStyles["footer-eyebrow"]}`}>Informasi organisasi</p>
          <h2>{profile?.nama_singkat || profile?.nama || "Organisasi"}</h2>
          {profile?.alamat ? <p>{profile.alamat}</p> : null}
          {profile?.telepon ? <p>Telepon: {profile.telepon}</p> : null}
          {profile?.email ? (
            <p>
              Email: <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          ) : null}
          {error ? <p className={shellStyles["footer-note"]}>Kontak belum dapat dimuat: {error}</p> : null}
        </div>
        <div className={shellStyles["footer-links"]}>
          <p className={`${uiStyles["eyebrow"]} ${shellStyles["footer-eyebrow"]}`}>Tautan terkait</p>
          {links.length ? (
            <ul>
              {links.map((link) => (
                <li key={link.id}>
                  <a href={link.url} target="_blank" rel="noreferrer">
                    {link.nama} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {loading
                ? "Memuat tautan terkait…"
                : error
                  ? "Tautan tidak tersedia saat ini."
                  : "Belum ada tautan yang dipublikasikan."}
            </p>
          )}
        </div>
      </div>
      <div className={shellStyles["footer-bottom"]}>
        <p>
          Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework,
          bukan website resmi organisasi.
        </p>
        <p>
          Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg"
            target="_blank"
            rel="noreferrer"
          >
            Wikimedia Commons
          </a>
          , lisensi CC BY-SA 4.0.
        </p>
      </div>
      </footer>
    </>
  );
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className={shellStyles["site-main"]}>{children}</main>
      <SiteFooter />
    </>
  );
}
