let chartPie;
let chartBar;
let editIndex = null;

function getData(){
  return JSON.parse(localStorage.getItem("expenses")) || [];
}

function saveData(data){
  localStorage.setItem("expenses", JSON.stringify(data));
}

function formatRupiah(n){
  return new Intl.NumberFormat("id-ID").format(n);
}

function showToast(msg){
  let t=document.getElementById("toast");
  t.innerText=msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"),2000);
}

function toggleDark(){
  document.body.classList.toggle("dark");
}

document.addEventListener("DOMContentLoaded",()=>{
  let nominal=document.getElementById("nominal");

  nominal.addEventListener("input",function(){
    let angka=this.value.replace(/\D/g,"");
    if(!angka){this.value="";return;}
    this.value=formatRupiah(angka);
  });
});

function tambahData(){
  let nama=document.getElementById("nama").value;
  let nominal=document.getElementById("nominal").value.replace(/\D/g,"");
  let tanggal=document.getElementById("tanggal").value;
  let kategori=document.getElementById("kategori").value;

  if(!nama||!nominal||!tanggal||!kategori){
    showToast("Isi semua field!");
    return;
  }

  let data=getData();

  if(editIndex!==null){
    data[editIndex] = {
      ...data[editIndex],
      nama,
      nominal:+nominal,
      tanggal,
      kategori
    };
    editIndex = null;
    showToast("Data diupdate!");
  } else {
    data.push({nama,nominal:+nominal,tanggal,kategori,done:false});
    showToast("Data ditambahkan!");
  }

  saveData(data);
  tampilkanData();
  resetForm();
}

function editData(i){
  let data=getData();
  let item=data[i];

  document.getElementById("nama").value=item.nama;
  document.getElementById("nominal").value=formatRupiah(item.nominal);
  document.getElementById("tanggal").value=item.tanggal;
  document.getElementById("kategori").value=item.kategori;

  editIndex = i;

  window.scrollTo({top:0, behavior:"smooth"});
}

function resetForm(){
  document.getElementById("nama").value="";
  document.getElementById("nominal").value="";
  document.getElementById("tanggal").value="";
  document.getElementById("kategori").value="";
}

function toggleDone(i){
  let data=getData();
  data[i].done=!data[i].done;
  saveData(data);
  tampilkanData();
}

function hapusData(i){
  if(!confirm("Hapus data?")) return;
  let data=getData();
  data.splice(i,1);
  saveData(data);
  tampilkanData();
}

function resetData(){
  if(!confirm("Hapus semua data?")) return;
  localStorage.removeItem("expenses");
  tampilkanData();
}

function tampilkanData(){
  let data=getData();
  let filter=document.getElementById("filterKategori").value;

  let listBelum=document.getElementById("listBelum");
  let listSelesai=document.getElementById("listSelesai");

  listBelum.innerHTML="";
  listSelesai.innerHTML="";

  let belum=0, sudah=0;

  data.forEach((item,i)=>{

    if(filter!=="all" && item.kategori!==filter) return;

    if(item.done) sudah+=item.nominal;
    else belum+=item.nominal;

    let html=`
    <li class="${item.done?'done':''}">
      <input type="checkbox" onclick="toggleDone(${i})" ${item.done?'checked':''}>

      <div class="isi">
        <strong>${item.nama}</strong><br>
        Rp ${formatRupiah(item.nominal)}<br>
        📅 ${item.tanggal}
      </div>

      <div class="actions">
        <button onclick="editData(${i})">✏️</button>
        <button onclick="hapusData(${i})">🗑️</button>
      </div>
    </li>`;

    item.done ? listSelesai.innerHTML+=html : listBelum.innerHTML+=html;
  });

  document.getElementById("totalBelum").innerText="Rp "+formatRupiah(belum);
  document.getElementById("totalSelesai").innerText="Rp "+formatRupiah(sudah);
  document.getElementById("totalSemua").innerText="Rp "+formatRupiah(belum+sudah);

  updateChart(data);
}

function updateChart(data){

  let filtered = data.filter(i => !i.done);

  let map={};

  filtered.forEach(i=>{
    if(!map[i.kategori]) map[i.kategori]=0;
    map[i.kategori]+=i.nominal;
  });

  let labels=Object.keys(map);
  let values=Object.values(map);

  let warnaMap = {
    "🍜 Makan": "#ffb3c6",
    "🚗 Transportasi": "#bde0fe",
    "🛍️ Belanja": "#caffbf",
    "🏠 Kebutuhan Harian": "#ffd6a5",
    "🎉 Hiburan": "#e7c6ff",
    "➕ Lainnya": "#ffc8dd"
  };

  let colors = labels.map(l => warnaMap[l] || "#ddd");

  let ctx1=document.getElementById("chartPie").getContext("2d");
  let ctx2=document.getElementById("chartBar").getContext("2d");

  if(chartPie) chartPie.destroy();
  if(chartBar) chartBar.destroy();

  chartPie=new Chart(ctx1,{
    type:"pie",
    data:{
      labels,
      datasets:[{
        data:values,
        backgroundColor:colors
      }]
    }
  });

  chartBar=new Chart(ctx2,{
    type:"bar",
    data:{
      labels,
      datasets:[{
        label:"Belum Dibayar",
        data:values,
        backgroundColor:colors
      }]
    }
  });
}

window.onload=tampilkanData;