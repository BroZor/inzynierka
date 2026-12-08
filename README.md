# Happening – System wspomagający organizację wydarzeń

**Happening** to pełnostackowa aplikacja webowa wspierająca organizację, promowanie oraz odkrywanie wydarzeń kulturalnych, edukacyjnych i towarzyskich. Projekt został zrealizowany jako praca inżynierska na Politechnice Lubelskiej (2024).

## Spis treści

- [Główne funkcjonalności](#główne-funkcjonalności)
- [Stos technologiczny](#stos-technologiczny)
- [Struktura projektu](#struktura-projektu)
- [Wymagania wstępne](#wymagania-wstępne)
- [Instalacja i konfiguracja](#instalacja-i-konfiguracja)
- [Uruchomienie aplikacji](#uruchomienie-aplikacji)
- [Testy](#testy)
- [Konta testowe](#konta-testowe)
- [Autorzy](#autorzy)

## Główne funkcjonalności

- **Przeglądanie i wyszukiwanie wydarzeń:** filtrowanie po dacie, lokalizacji (kraj, województwo, miasto), kategorii, tematyce, cenie (darmowe/płatne) oraz wyszukiwanie pełnotekstowe.
- **Zarządzanie wydarzeniami:** tworzenie, edycja i usuwanie wydarzeń (obsługa wydarzeń jednodniowych i wielodniowych, harmonogramów, lokalizacji, zdjęć oraz informacji o biletach).
- **Udział i zapisywanie:** oznaczanie zainteresowania (`Interested`), potwierdzanie obecności (`Attending`) oraz zapisywanie wydarzeń na później.
- **System promowania wydarzeń:** możliwość wyróżnienia wydarzenia poprzez wybór pakietu promocyjnego (_Light_, _Medium_, _Great_).
- **System ocen i opinii:** dodawanie, edycja i usuwanie recenzji wraz z oceną gwiazdkową dla wydarzeń, w których użytkownik wziął udział.
- **Uwierzytelnianie i autoryzacja:** rejestracja, logowanie, resetowanie hasła e-mailem oraz obsługa sesji oparta na tokenach JWT (_Access Token_ + _Refresh Token_ w ciasteczku `httpOnly`).
- **Moderacja i panel administratora:** zgłaszanie nieodpowiednich wydarzeń i komentarzy oraz dedykowany panel administracyjny do obsługi zgłoszeń, użytkowników i słowników (kategorie, tematy, lokalizacje).

## Stos technologiczny

### Frontend

- **React 18** + **Vite**
- **React Router v6** (routing i ochrona tras według ról)
- **Axios** (komunikacja z API + interceptory do automatycznego odświeżania tokenów JWT)
- **CSS3** (dedykowane arkusze stylów komponentów)

### Backend

- **Node.js** + **Express.js**
- **Prisma ORM** (modelowanie danych, migracje, zapytania)
- **MySQL / MariaDB** (relacyjna baza danych – 18 tabel)
- **JSON Web Token (JWT)** + **bcrypt** (uwierzytelnianie i hashowanie haseł)
- **Multer** (obsługa przesyłania zdjęć profilowych i grafik wydarzeń)
- **Nodemailer** (wysyłanie wiadomości e-mail do resetowania hasła)
- **Jest** + **Supertest** (testy jednostkowe kontrolerów)

## Struktura projektu

```text
Inzynierka-Express-React-Prisma/
├── backend/
│   ├── config/          # Konfiguracja CORS i dozwolonych adresów
│   ├── controllers/     # Logika biznesowa (wydarzenia, użytkownicy, opinie, admin, zgłoszenia)
│   ├── middleware/      # Weryfikacja JWT, kontrola ról, upload plików (Multer)
│   ├── prisma/          # Schemat bazy danych (schema.prisma) i zrzut SQL (happening.sql)
│   ├── public/images/   # Przechowywane zdjęcia profilowe i grafiki wydarzeń
│   ├── routes/          # Definicje endpointów REST API
│   ├── tests/           # Testy jednostkowe (Jest)
│   ├── utils/           # Funkcje pomocnicze (wysyłka e-mail, obsługa plików)
│   └── server.js        # Punkt startowy serwera Express
├── frontend/
│   ├── public/          # Zasoby statyczne
│   └── src/
│       ├── api/         # Konfiguracja instancji Axios
│       ├── assets/      # Ikony, obrazy i tła
│       ├── components/  # Komponenty UI podzielone na moduły funkcjonalne
│       ├── context/     # Kontekst uwierzytelniania (AuthProvider)
│       └── hooks/       # Własne hooki React (useAuth, useAxiosPrivate, useRefreshToken)
├── baza.mwb             # Model bazy danych dla MySQL Workbench
└── README.md
```

## Wymagania wstępne

Przed uruchomieniem projektu upewnij się, że masz zainstalowane:

- **Node.js** (zalecana wersja `18.x` lub `20.x`) oraz **npm**
- **MySQL / MariaDB Server** (np. w ramach pakietu **XAMPP** lub samodzielnej instancji MySQL 8.0+)

## Instalacja i konfiguracja

### 1. Klonowanie repozytorium

```bash
git clone https://github.com/brozor/inzynierka.git
cd inzynierka/Inzynierka-Express-React-Prisma
```

### 2. Import bazy danych

1. Uruchom serwer **MySQL / MariaDB** (np. w panelu sterowania XAMPP).
2. Zaimportuj gotowy zrzut bazy danych z pliku `backend/prisma/happening.sql`:
   - **Przez phpMyAdmin:** przejdź do zakładki **Import**, wybierz plik `backend/prisma/happening.sql` i kliknij **Importuj** (nie musisz wcześniej ręcznie tworzyć bazy — skrypt sam wykona `CREATE SCHEMA IF NOT EXISTS mydb` i przełączy się na schemat `mydb`).
   - **Przez terminal:**
     ```bash
     mysql -u root -p < backend/prisma/happening.sql
     ```

> **Uwaga:** Skrypt `happening.sql` tworzy bazę o nazwie **`mydb`** (z kodowaniem `utf8`), zawierającą strukturę 18 tabel oraz zestaw danych startowych:
>
> - **słowniki lokalizacji i klasyfikacji:** 3 kraje (`Polska`, `Niemcy`, `Francja`), 49 województw/regionów, 120 miast, 10 kategorii oraz 20 tematów wydarzeń,
> - **dane przykładowe:** 3 konta użytkowników, 4 przykładowe wydarzenia (w tym wielodniowe), opinie oraz zgłoszenia moderacyjne.
> - _(Tabele `promotion`, `event_promotion` i `event_image` są puste po imporcie — pakiety promocyjne można dodać z poziomu panelu administratora lub bezpośrednio w bazie)._

### 3. Konfiguracja Backendu

Przejdź do katalogu `backend` i zainstaluj zależności:

```bash
cd backend
npm install
```

Utwórz plik `.env` w katalogu `backend` i uzupełnij go według poniższego wzoru (zwróć uwagę, aby nazwa bazy na końcu `DATABASE_URL` odpowiadała zaimportowanemu schematowi **`mydb`**):

```env
# Połączenie z bazą danych MySQL (domyślna nazwa bazy ze skryptu happening.sql to mydb)
DATABASE_URL="mysql://root:@localhost:3306/mydb"

# Klucze szyfrujące dla tokenów JWT (wpisz dowolne długie ciągi znaków)
ACCESS_TOKEN_SECRET="twoj_sekretny_klucz_access_token"
REFRESH_TOKEN_SECRET="twoj_sekretny_klucz_refresh_token"
RESET_TOKEN_SECRET="twoj_sekretny_klucz_reset_token"

# Konfiguracja konta pocztowego SMTP (wymagane do funkcji przypominania hasła)
EMAIL_USER="twoj_email@gmail.com"
EMAIL_PASS="haslo_aplikacji_smtp"
```

Wygeneruj klienta Prisma na podstawie schematu:

```bash
npx prisma generate
```

### 4. Konfiguracja Frontendu

Otwórz nowy terminal, przejdź do katalogu `frontend` i zainstaluj zależności:

```bash
cd ../frontend
npm install
```

_(Opcjonalnie)_ Jeśli backend działa na innym porcie niż domyślny `3500`, zaktualizuj adres bazowy w pliku `frontend/src/api/axios.js`.

## Uruchomienie aplikacji

Aplikacja wymaga jednoczesnego uruchomienia serwera API (port `3500`) oraz klienta deweloperskiego Vite (port `5173`).

1. **Uruchomienie Backendu** (w katalogu `backend`):

   ```bash
   npm run dev
   ```

   Serwer uruchomi się pod adresem: `http://localhost:3500`

2. **Uruchomienie Frontendu** (w katalogu `frontend`):
   ```bash
   npm run dev
   ```
   Aplikacja będzie dostępna w przeglądarce pod adresem: `http://localhost:5173`

## Testy

Backend posiada zestaw testów jednostkowych napisanych z wykorzystaniem biblioteki **Jest**. Aby je uruchomić, wykonaj w katalogu `backend`:

```bash
npm test
```

## Konta testowe

Po zaimportowaniu pliku `happening.sql` w tabelach `user` i `credentials` znajdują się następujące konta testowe:

| Rola              | Login        | E-mail               | Hasło                                         |
| :---------------- | :----------- | :------------------- | :-------------------------------------------- |
| **Administrator** | `admin12345` | `admin@gmail.com`    | `Admin123!` _(lub zgodne z hashem w zrzucie)_ |
| **Użytkownik**    | `user12345`  | `user@gmail.com`     | `User123!`                                    |
| **Użytkownik**    | `konto123!`  | `konto123@gmail.com` | `Konto123!`                                   |

_(Wskazówka: Jeśli którekolwiek z haseł testowych nie zadziała, możesz zarejestrować nowe konto z poziomu formularza rejestracji w aplikacji, a następnie — aby nadać mu uprawnienia administratora — zmienić wartość kolumny `admin` z `0` na `1` w tabeli `user`)._

## Autorzy

- **Katarzyna Magryta**
- **Martyna Majkut**
- **Jakub Marciniuk**

_Promotor pracy dyplomowej: dr inż. Grzegorz Kozieł – Politechnika Lubelska_
