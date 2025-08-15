import { useState, useEffect } from 'react'
import Header from './components/Header'
import File from './components/File'
import Footer from './components/Footer'
import generateMessage from './utilities/generateMessage'
import './styles.css'
import { detect } from 'detect-browser'

export default function App({ serverGeneratedFileId }) {
  const [userData, setUserData] = useState({
    userId: crypto.randomUUID(),
    downloadRequested: false,
    downloadTimeStamp: undefined,
    requestedFileId: undefined,
    browser: undefined,
    location: {
      ip: undefined,
      city: undefined,
      country: undefined,
    },
  })
  const [location, setLocation] = useState({
    ip: '',
    city: '',
    country: '',
  })

  const [ip, setIp] = useState('')

  if (userData.downloadRequested) {
    generateMessage(userData)
  }

  const getData = async () => {
    await fetch('https://api.ipify.org/?format=json')
      .then((response) => response.json())
      .then((data) => setIp(data.ip))
  }

  const handleClick = () => {
    getLocate()
  }

  const getLocate = () => {
    navigator.geolocation.getCurrentPosition(success, error, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    })
    function success(pos) {
      const crd = pos.coords
      var coordinates = [crd.latitude, crd.longitude]
      getCity(coordinates)
    }

    function error(err) {
      console.warn(`ERROR(${err.code}): ${err.message}`)
    }
  }

  function getCity(coordinates) {
    var xhr = new XMLHttpRequest()
    var lat = coordinates[0]
    var lng = coordinates[1]

    // Paste your LocationIQ token below.
    xhr.open(
      'GET',
      `https://us1.locationiq.com/v1/reverse.php?key=pk.ef6e7946eb8b9dac8cd26e8362cba2c3&lat=${lat}&lon=${lng}&format=json`,
      true
    )
    xhr.send()
    xhr.onreadystatechange = processRequest
    xhr.addEventListener('readystatechange', processRequest, false)

    function processRequest(e) {
      if (xhr.readyState == 4 && xhr.status == 200) {
        var response = JSON.parse(xhr.responseText)
        setLocation({
          city: response.address.province,
          country: response.address.country,
          ip: ip,
        })
        return
      }
    }
  }

  useEffect(() => {
    getData()
    if (userData.downloadRequested) {
      throw Error('userID değişti :-(')
    }

    if (location.city) {
      setUserData((p) => ({
        ...p,
        downloadRequested: true,
        downloadTimeStamp: new Date().toLocaleString(),
        requestedFileId: document
          .getElementById('btn')
          .getAttribute('data-file-id'),
        browser: detect(),
        location: location,
      }))
    }
  }, [userData.userId, location])

  return (
    <div>
      <Header />
      <main>
        <File />
        <div>
          <button
            id="btn"
            className="download-button"
            data-file-id={serverGeneratedFileId}
            onClick={handleClick}
            disabled={userData.downloadRequested}
          >
            İndir
          </button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
