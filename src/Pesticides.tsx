import { useEffect, useRef, useState } from "react";

interface PestRecommendation {
  id: string;
  name: string;
  scientificName: string;
  hostCrop: string;
  symptoms: string;
  activeIngredients: string;
  chemicalNotes: string;
  naturalAlternative: string;
  naturalComponents: string;
  naturalNotes: string;
  ipmActions: string;
}

const pestDataset: PestRecommendation[] = [
  {
    id: "H001",
    name: "Wereng batang cokelat",
    scientificName: "Nilaparvata lugens",
    hostCrop: "Padi",
    symptoms: "Mengisap cairan tanaman; dapat menyebabkan hopperburn dan berperan sebagai vektor virus.",
    activeIngredients: "Pymetrozine; dinotefuran; triflumezopyrim",
    chemicalNotes: "Insektisida; pilih hanya produk yang labelnya mencantumkan padi dan wereng batang cokelat.",
    naturalAlternative: "Ekstrak mimba (Azadirachta indica)",
    naturalComponents: "Azadirachtin dan senyawa limonoid",
    naturalNotes: "Berpotensi sebagai penghambat makan dan pertumbuhan; efektivitas lapangan perlu diuji.",
    ipmActions: "Tanam serempak; pemupukan berimbang; pantau populasi; konservasi laba-laba dan predator; hindari insektisida spektrum luas yang memicu resurjensi."
  },
  {
    id: "H002",
    name: "Penggerek batang padi",
    scientificName: "Scirpophaga incertulas",
    hostCrop: "Padi",
    symptoms: "Larva menggerek batang; gejala sundep pada fase vegetatif dan beluk pada fase generatif.",
    activeIngredients: "Klorantraniliprol; dimehipo; spinetoram",
    chemicalNotes: "Insektisida; periksa sasaran, stadia hama, waktu aplikasi, dan pembatasan label.",
    naturalAlternative: "Ekstrak mimba",
    naturalComponents: "Azadirachtin dan limonoid",
    naturalNotes: "Potensi mengganggu makan/perkembangan; tidak menggantikan pemantauan dan pengelolaan jerami/tunggul.",
    ipmActions: "Pengamatan kelompok telur; pengumpulan kelompok telur; pengelolaan tunggul/jerami sesuai rekomendasi lokal; parasitoid telur seperti Trichogramma spp. bila tersedia dan sesuai."
  },
  {
    id: "H003",
    name: "Tikus sawah",
    scientificName: "Rattus argentiventer",
    hostCrop: "Padi",
    symptoms: "Memotong anakan dan malai; kerusakan dapat terjadi sejak persemaian hingga menjelang panen.",
    activeIngredients: "Rodentisida terdaftar bila diperlukan",
    chemicalNotes: "Bukan insektisida. Utamakan pengendalian tik
