import { ethers } from "https://esm.sh/ethers@6";

// ================= CONFIG =================
const NFT_CONTRACT = "0xE03458542829D8Ccd88bDA962894a2B1b2B860fC";

let provider;
let signer;
let userAddress;

// ABI
const nftABI = [
  "function tokenCounter() view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function mintGreenNFT() payable returns (uint256)",
  "function tokenURI(uint256 tokenId) view returns (string)"
];

// ================= CONECTAR WALLET =================
// Conectar wallet
window.connectWallet = async function () {
  try {
    if (!window.ethereum) {
      alert("MetaMask no detectado");
      return;
    }
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    userAddress = await signer.getAddress();
    document.getElementById("connectBtn").innerText =
      userAddress.slice(0, 6) + "..." + userAddress.slice(-4);
    console.log("Wallet conectada:", userAddress);
    loadMyNFTs();
  } catch (err) {
    console.error("Error conectando wallet:", err);
    alert("Falló al conectar la wallet");
  }
};

// ================= MINTEAR =================
async function mintNFT() {
  if (!signer) {
    alert("Conecta primero la wallet");
    return;
  }

  const amount = document.getElementById("donationInput").value;

  if (!amount || Number(amount) <= 0) {
    alert("Ingresa una donación válida");
    return;
  }

  try {
    const contract = new ethers.Contract(
      NFT_CONTRACT,
      nftABI,
      signer
    );

    const tx = await contract.mintGreenNFT({
      value: ethers.parseEther(amount)
    });

    await tx.wait();

    alert("NFT emitido correctamente 🌱");
    console.log("TX:", tx.hash);

    loadMyNFTs();

  } catch (err) {
    console.error("Error al mintear:", err);
    alert("Error al mintear NFT");
  }
}

// ================= CARGAR NFTs =================
async function loadMyNFTs() {
  if (!provider || !userAddress) return;

  const contract = new ethers.Contract(
    NFT_CONTRACT,
    nftABI,
    provider
  );

  const total = await contract.tokenCounter();

  const gallery = document.getElementById("nft-gallery");
  gallery.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const owner = await contract.ownerOf(i);

    if (owner.toLowerCase() === userAddress.toLowerCase()) {
      const tokenURI = await contract.tokenURI(i);

      gallery.innerHTML += `
        <div style="border:1px solid #ccc; padding:10px; margin-bottom:10px; border-radius:6px; background:#ffffff;">
          <strong>Token #${i}</strong><br/>
          <a href="${tokenURI}" target="_blank">Ver Metadata</a>
        </div>
     ` ;
    }
  }
}

// ================= EVENT LISTENERS =================
document.addEventListener("DOMContentLoaded", () => {

  document
    .getElementById("connectBtn")
    .addEventListener("click", connectWallet);

  document
    .getElementById("mintBtn")
    .addEventListener("click", mintNFT);

});
