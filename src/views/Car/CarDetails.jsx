import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Spinner, Badge, Alert, Dropdown } from 'react-bootstrap';
import Cookies from 'js-cookie';

const CarDetails = () => {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCarDetails = async () => {
      const token = Cookies.get('token');

      if (!token) {
        navigate('/auth/signin-1', { replace: true });
        return;
      }

      try {
        const response = await fetch(`https://ejjar-motors.onrender.com/api/car/${carId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });

        if (response.status === 401) {
          Cookies.remove('token');
          navigate('/auth/signin-1', { replace: true });
          return;
        }

        const data = await response.json();

        if (response.ok) {
          setCar(data.car || data);
        } else {
          setError(data.message || 'Failed to fetch car details');
        }
      } catch (err) {
        setError('Something went wrong. Try again!');
      } finally {
        setLoading(false);
      }
    };

    if (carId) {
      fetchCarDetails();
    }
  }, [carId, navigate]);

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <Spinner animation="border" variant="primary" role="status" style={{ width: '4rem', height: '4rem' }} />
          <p className="mt-3 fw-bold text-primary">Loading Car Details...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-4">
        <Alert variant="danger">{error}</Alert>
        <Button variant="primary" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Container>
    );
  }

  if (!car) {
    return (
      <Container className="my-4">
        <Alert variant="warning">Car not found</Alert>
        <Button variant="primary" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Button variant="outline-secondary" onClick={() => navigate(-1)}>
          ← Back to Cars
        </Button>

        <Dropdown>
          <Dropdown.Toggle variant="primary" id="dropdown-actions">
            Actions
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item onClick={() => navigate(`/app/allcar/analytics/${carId}/edit`)}>✏️ Edit Car</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>

      <Card>
        <Card.Header className="bg-primary text-white">
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="mb-0">{car.title}</h3>
            <Badge
              bg={
                car.status === 'Available'
                  ? 'success'
                  : car.status === 'Sold'
                    ? 'danger'
                    : car.status === 'Pending'
                      ? 'warning'
                      : 'secondary'
              }
            >
              {car.status}
            </Badge>
          </div>
        </Card.Header>

        <Card.Body>
          {/* Images Gallery */}
          {car.images && car.images.length > 0 && (
            <Row className="mb-4">
              <Col>
                <h5>Images</h5>
                <div className="d-flex flex-wrap gap-2">
                  {car.images.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${car.title} ${index + 1}`}
                      style={{ width: '200px', height: '150px', objectFit: 'cover', borderRadius: '5px' }}
                      onError={(e) => {
                        e.target.src = '/default-car.jpg';
                      }}
                    />
                  ))}
                </div>
              </Col>
            </Row>
          )}

          <Row>
            {/* Left Column - Basic Info & Specifications */}
            <Col md={6}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Basic Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col sm={6}>
                      <strong>Make:</strong> {car.make}
                    </Col>
                    <Col sm={6}>
                      <strong>Model:</strong> {car.model}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Variant:</strong> {car.variant || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Year:</strong> {car.year}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Color:</strong> {car.color || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Body Type:</strong> {car.bodyType}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Fuel Type:</strong> {car.fuelType}
                    </Col>
                    <Col sm={6}>
                      <strong>Transmission:</strong> {car.transmission}
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Specifications</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col sm={6}>
                      <strong>Engine CC:</strong> {car.engineCC || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Power (BHP):</strong> {car.powerBhp || 'N/A'}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Torque (Nm):</strong> {car.torqueNm || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Mileage:</strong> {car.mileage ? `${car.mileage} kmpl` : 'N/A'}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Seating Capacity:</strong> {car.seatingCapacity || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Doors:</strong> {car.doors}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Fuel Tank Capacity:</strong> {car.fuelTankCapacity ? `${car.fuelTankCapacity}L` : 'N/A'}
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Ownership Details</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col sm={6}>
                      <strong>KM Driven:</strong> {car.kmDriven?.toLocaleString()}
                    </Col>
                    <Col sm={6}>
                      <strong>Owners:</strong> {car.owners}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Ownership Type:</strong> {car.ownershipType}
                    </Col>
                    <Col sm={6}>
                      <strong>Condition:</strong> {car.condition}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Accident History:</strong>
                      <Badge bg={car.accidentHistory ? 'danger' : 'success'} className="ms-2">
                        {car.accidentHistory ? 'Yes' : 'No'}
                      </Badge>
                    </Col>
                    <Col sm={6}>
                      <strong>Service History:</strong>
                      <Badge bg={car.serviceHistory ? 'success' : 'secondary'} className="ms-2">
                        {car.serviceHistory ? 'Available' : 'Not Available'}
                      </Badge>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>

            {/* Right Column - Pricing, Location, Registration */}
            <Col md={6}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Pricing</h5>
                </Card.Header>
                <Card.Body>
                  <div className="text-center mb-3">
                    <h4 className="text-primary">${car.usdprice?.toLocaleString()}</h4>
                    <p className="text-muted">SSP {car.sspprice?.toLocaleString()}</p>
                  </div>

                  <Row>
                    <Col sm={6}>
                      <strong>Expected Price:</strong>
                      {car.expectedPrice ? ` $${car.expectedPrice.toLocaleString()}` : 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Market Value:</strong>
                      {car.marketValue ? ` $${car.marketValue.toLocaleString()}` : 'N/A'}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col>
                      <strong>Negotiable:</strong>
                      <Badge bg={car.negotiable ? 'success' : 'secondary'} className="ms-2">
                        {car.negotiable ? 'Yes' : 'No'}
                      </Badge>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Registration & Insurance</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col sm={6}>
                      <strong>Registration Number:</strong> {car.registrationNumber || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>Registration Year:</strong> {car.registrationYear || 'N/A'}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Registration State:</strong> {car.registrationState || 'N/A'}
                    </Col>
                    <Col sm={6}>
                      <strong>RTO:</strong> {car.rto || 'N/A'}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col sm={6}>
                      <strong>Insurance Type:</strong> {car.insuranceType}
                    </Col>
                    <Col sm={6}>
                      <strong>Loan on Car:</strong>
                      <Badge bg={car.loanOnCar ? 'warning' : 'success'} className="ms-2">
                        {car.loanOnCar ? 'Yes' : 'No'}
                      </Badge>
                    </Col>
                  </Row>
                  {car.insuranceValidity && (
                    <Row className="mt-2">
                      <Col>
                        <strong>Insurance Valid Till:</strong> {new Date(car.insuranceValidity).toLocaleDateString()}
                      </Col>
                    </Row>
                  )}
                  {car.pucValidTill && (
                    <Row className="mt-2">
                      <Col>
                        <strong>PUC Valid Till:</strong> {new Date(car.pucValidTill).toLocaleDateString()}
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>

              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Location</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col sm={6}>
                      <strong>City:</strong> {car.city}
                    </Col>
                    <Col sm={6}>
                      <strong>State:</strong> {car.state}
                    </Col>
                  </Row>
                  {car.pinCode && (
                    <Row className="mt-2">
                      <Col>
                        <strong>PIN Code:</strong> {car.pinCode}
                      </Col>
                    </Row>
                  )}
                  {car.address && (
                    <Row className="mt-2">
                      <Col>
                        <strong>Address:</strong> {car.address}
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>

              <Card>
                <Card.Header>
                  <h5 className="mb-0">Listing Details</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col sm={6}>
                      <strong>Listing Type:</strong> {car.listingType}
                    </Col>
                    <Col sm={6}>
                      <strong>Featured:</strong>
                      <Badge bg={car.featured ? 'success' : 'secondary'} className="ms-2">
                        {car.featured ? 'Yes' : 'No'}
                      </Badge>
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col>
                      <strong>Is Dealer:</strong>
                      <Badge bg={car.isDealer ? 'info' : 'secondary'} className="ms-2">
                        {car.isDealer ? 'Yes' : 'No'}
                      </Badge>
                    </Col>
                  </Row>
                  {car.createdAt && (
                    <Row className="mt-2">
                      <Col>
                        <strong>Listed On:</strong> {new Date(car.createdAt).toLocaleDateString()}
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Description */}
          {car.description && (
            <Card className="mt-4">
              <Card.Header>
                <h5 className="mb-0">Description</h5>
              </Card.Header>
              <Card.Body>
                <p>{car.description}</p>
              </Card.Body>
            </Card>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default CarDetails;
