import { useState } from 'react'
import { useEffect } from 'react'
import logoNimble from './assets/nimble.png'
import './App.css'

const BASE_URL = "";
console.log("arriba ")
function App() {
  const [jobs, setJobs] = useState([]);
  const [repoUrls, setRepoUrls] = useState({});

  // Recuperamos los datos de usuario
  const [usuario, setUsuario] = useState(null)
  const correo = "abel.berges@gmail.com"

  useEffect(() =>{
    const fetchUser = async () => {
      try {
        const response = await fetch(`/api/candidate/get-by-email?email=${correo}`);
        if(!response.ok) {
          throw new Error("Error recuperando el usuario");
        }
        const data = await response.json();
        setUsuario(data)
      }catch (error) {
        console.log("Error para cargar el usuario");
        setUsuario(null);
      }
    };
    fetchUser();
  }, []);

  // Pedimos la lista de trabajos
  useEffect(() => {
  const fetchJobs = async () => {
    try {
      const response = await fetch("/api/jobs/get-list");

      if (!response.ok) {
        throw new Error("Error en la respuesta del servidor");
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        setJobs(data);
      } else {
        console.error("La API no devolvió un array");
        setJobs([]);
      }
    } catch (error) {
      console.error("Error cargando trabajos:", error);
      setJobs([]);
    }
  };

  fetchJobs();
}, []);

  // Guardar lo que escriben en un input
  const ManejarCambiosInput = (jobId, value) => {
    setRepoUrls({
      ...repoUrls,
      [jobId]: value,
    });
  };

  // Enviamos los datos para la postulación
  const eventosSubmit = (jobId) => {
    if (!usuario) {
      alert("No se ha cargado el usuario todavía");
      return;
    }
    const body = {
      uuid: usuario.uuid,
      applicationId: usuario.applicationId,
      jobId: jobId,
      candidateId: usuario.candidateId,
      repoUrl: repoUrls[jobId],
    };
    console.log("Body objeto ", body);
    console.log("Body json ", JSON.stringify(body, null, 2));

    fetch("/api/candidate/apply-to-job", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })
      .then((response) => response.json())
      .then((data) => {
        //console.log("Respuesta del POST ", data);
        if (data.ok) {
          alert("Postulación enviada correctamente 🚀");
        } else {
          alert("Hubo un error " );
        }
      })
      .catch((error) => {
        console.error("Error enviando postulación:", error);
      });
  };

  return (
    <div className='container'>
      <img src={logoNimble} alt="Company logo" className="logo-empresa" />
      <h1>Lista de trabajos</h1>

      {jobs.map((job) => (
        <div
          key={job.id}
          className='trabajo'
        >
          <h3>{job.title}</h3>

          <input
            type="text"
            placeholder="URL de tu repo de GitHub"
            value={repoUrls[job.id] || ""}
            onChange={(e) =>
              ManejarCambiosInput(job.id, e.target.value)
            }
            style={{ marginRight: "10px" }}
          />

          <button onClick={() => eventosSubmit(job.id)}
            disabled={!repoUrls[job.id]?.trim() || !usuario}>
            Submit
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;
