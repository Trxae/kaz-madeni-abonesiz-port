CREATE TABLE IF NOT EXISTS dunya_olay (
 kanal TEXT NOT NULL, mid TEXT NOT NULL, il INTEGER NOT NULL CHECK(il BETWEEN 1 AND 175),
 tur TEXT NOT NULL, ad TEXT, ts INTEGER NOT NULL, bitis INTEGER, kaynak INTEGER, ganimet INTEGER,
 PRIMARY KEY(kanal,mid,il,tur)
);
CREATE INDEX IF NOT EXISTS dunya_olay_zaman ON dunya_olay(kanal,ts DESC);
CREATE INDEX IF NOT EXISTS dunya_olay_il ON dunya_olay(kanal,il,tur,ts DESC);
CREATE TABLE IF NOT EXISTS dunya_gozlem (
 kanal TEXT NOT NULL, il INTEGER NOT NULL CHECK(il BETWEEN 1 AND 175),
 tur TEXT NOT NULL, ad TEXT, kisi TEXT NOT NULL, ts INTEGER NOT NULL,
 PRIMARY KEY(kanal,il,tur,kisi)
);
CREATE INDEX IF NOT EXISTS dunya_gozlem_kisi ON dunya_gozlem(kisi,ts DESC);
CREATE INDEX IF NOT EXISTS dunya_gozlem_zaman ON dunya_gozlem(ts);
