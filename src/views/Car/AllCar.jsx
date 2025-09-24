import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
// import ViewDetails from "../../../components/ViewCarDetails";
// import { CurrencyContext } from "../../../components/CurrencyContext";
import './AllCar.css';
import { Container, Spinner } from 'react-bootstrap';

export default function AllCar() {
  const [cars, setCars] = useState([]);
  //   const [selectedCar, setSelectedCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  //   const { currency } = useContext(CurrencyContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCars = async () => {
      const token = Cookies.get('token');

      if (!token) {
        navigate('/auth/signin-1', { replace: true });
        return;
      }

      try {
        const response = await fetch('https://ejjar-motors.onrender.com/api/car', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
            Expires: '0'
          }
        });

        if (response.status === 401) {
          Cookies.remove('token');
          navigate('/auth/signin-1', { replace: true });
          return;
        }

        const data = await response.json();

        if (response.ok) {
          const carsWithPrices = (data.cars || []).map((car) => ({
            ...car,
            sspprice: car.sspprice,
            usdprice: car.usdprice
          }));
          setCars(carsWithPrices);
        } else {
          setError(data.message || 'Failed to fetch cars');
        }
      } catch (err) {
        console.error(err);
        setError('Something went wrong. Try again!');
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [navigate]);

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <Spinner animation="border" variant="primary" role="status" style={{ width: '4rem', height: '4rem' }} />
          <p className="mt-3 fw-bold text-primary">Loading Car</p>
        </div>
      </Container>
    );
  }

  if (error) return <p>{error}</p>;

  return (
    <div className="carlist-container">
      <div className="carlist-grid">
        {cars.map((car) => {
          //   const price = currency === "USD" ? car.usdprice : car.sspprice;
          return (
            <div key={car._id} className="carlist-card">
              <img src={car.images?.[0]} alt={car.title} className="carlist-image" />
              <div className="carlist-info">
                <h3 className="carlist-name">{car.title}</h3>
                <p className="carlist-price">{/* {currency} {Number(price).toLocaleString()} */}</p>
                <button className="carlist-notify-btn" onClick={() => navigate(`/app/allcar/analytics/${car._id}`)}>
                  VIEW DETAILS
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* {selectedCar && (
        <ViewDetails car={selectedCar} onClose={() => setSelectedCar(null)} />
      )} */}
    </div>
  );
}
