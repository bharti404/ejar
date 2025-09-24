import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import Cookies from 'js-cookie';

const EditCar = () => {
  const navigate = useNavigate();
  const { carId } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Exact enum values from your backend schema
  const ENUM_VALUES = {
    fuelType: ['Petrol', 'Diesel', 'CNG', 'LPG', 'Electric', 'Hybrid'],
    transmission: ['Manual', 'Automatic', 'AMT', 'CVT', 'DCT'],
    bodyType: ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Coupe', 'Convertible', 'Pickup', 'Van', 'Other'],
    ownershipType: ['Individual', 'Company', 'Dealer'],
    condition: ['Excellent', 'Good', 'Fair', 'Poor'],
    insuranceType: ['Comprehensive', 'Third-Party', 'Zero-Dep', 'None'],
    status: ['Available', 'Sold', 'Pending', 'Under Verification'],
    listingType: ['Sell', 'Auction']
  };

  // Initial state matching your exact backend schema
  const [carData, setCarData] = useState({
    // Basic Info - Required fields
    title: '',
    description: '',
    images: [''],
    videos: [''],

    // Vehicle Details - Required fields
    make: '',
    model: '',
    variant: '',
    year: new Date().getFullYear(),
    registrationYear: new Date().getFullYear(),
    fuelType: 'Petrol',
    transmission: 'Manual',
    bodyType: 'Sedan',
    color: '',

    // Specs
    engineCC: 0,
    powerBhp: 0,
    torqueNm: 0,
    seatingCapacity: 5,
    doors: 4,
    mileage: 0,
    fuelTankCapacity: 0,

    // Ownership & Condition - Required: kmDriven
    kmDriven: 0,
    owners: 1,
    ownershipType: 'Individual',
    condition: 'Good',
    accidentHistory: false,
    serviceHistory: false,
    insuranceType: 'None',
    insuranceValidity: '',

    // Registration / Legal
    registrationNumber: '',
    registrationState: '',
    rto: '',
    pucValidTill: '',
    loanOnCar: false,
    hypothecation: '',

    // Location - Required: city, state
    city: '',
    state: '',
    pinCode: '',
    address: '',

    // Pricing - Required: usdprice, sspprice
    usdprice: 0,
    sspprice: 0,
    negotiable: false,
    expectedPrice: 0,
    marketValue: 0,

    // Status
    status: 'Available',
    listingType: 'Sell',
    featured: false,

    // User References
    seller: '',
    buyer: null,
    isDealer: false
  });

  // Fetch car data on component mount
  //   useEffect(() => {
  //     const fetchCarData = async () => {
  //       const token = Cookies.get('token');
  //       if (!token) {
  //         navigate('/auth/signin-1', { replace: true });
  //         return;
  //       }

  //       try {
  //         const response = await fetch(`https://ejjar-motors.onrender.com/api/car/${carId}`, {
  //           method: 'GET',
  //           headers: {
  //             'Content-Type': 'application/json',
  //             Authorization: `Bearer ${token}`,
  //           },
  //         });

  //         if (response.status === 401) {
  //           Cookies.remove('token');
  //           navigate('/auth/signin-1', { replace: true });
  //           return;
  //         }

  //         if (!response.ok) {
  //           throw new Error('Failed to fetch car data');
  //         }

  //         const data = await response.json();

  //         // Ensure arrays are properly initialized
  //         const processedData = {
  //           ...data,
  //           images: data.images && data.images.length > 0 ? data.images : [''],
  //           videos: data.videos && data.videos.length > 0 ? data.videos : [''],
  //           // Handle null/undefined values
  //           buyer: data.buyer || null,
  //           hypothecation: data.hypothecation || '',
  //           insuranceValidity: data.insuranceValidity || '',
  //           pucValidTill: data.pucValidTill || '',
  //           variant: data.variant || '',
  //           color: data.color || '',
  //           description: data.description || '',
  //           registrationNumber: data.registrationNumber || '',
  //           registrationState: data.registrationState || '',
  //           rto: data.rto || '',
  //           pinCode: data.pinCode || '',
  //           address: data.address || '',
  //         };

  //         setCarData(processedData);
  //       } catch (err) {
  //         setError('Failed to load car data');
  //         console.error('Error fetching car:', err);
  //       } finally {
  //         setFetchLoading(false);
  //       }
  //     };

  //     if (carId) {
  //       fetchCarData();
  //     }
  //   }, [carId, navigate]);

  useEffect(() => {
    const fetchCarData = async () => {
      const token = Cookies.get('token');
      if (!token) {
        navigate('/auth/signin-1', { replace: true });
        return;
      }

      try {
        console.log('Fetching car data for ID:', carId); // Debug log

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

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('API Response:', data); // Debug log - check this in browser console

        // Check if data is nested (common issue)
        const carDataFromAPI = data.data || data.car || data; // Try different common patterns
        console.log('Extracted car data:', carDataFromAPI);

        if (!carDataFromAPI) {
          throw new Error('No car data found in response');
        }

        // Process the data more carefully
        const processedData = {
          // Basic Info
          title: carDataFromAPI.title || '',
          description: carDataFromAPI.description || '',
          images: Array.isArray(carDataFromAPI.images) ? carDataFromAPI.images : [''],
          videos: Array.isArray(carDataFromAPI.videos) ? carDataFromAPI.videos : [''],

          // Vehicle Details
          make: carDataFromAPI.make || '',
          model: carDataFromAPI.model || '',
          variant: carDataFromAPI.variant || '',
          year: carDataFromAPI.year || new Date().getFullYear(),
          registrationYear: carDataFromAPI.registrationYear || new Date().getFullYear(),
          fuelType: carDataFromAPI.fuelType || 'Petrol',
          transmission: carDataFromAPI.transmission || 'Manual',
          bodyType: carDataFromAPI.bodyType || 'Sedan',
          color: carDataFromAPI.color || '',

          // Specs
          engineCC: carDataFromAPI.engineCC || 0,
          powerBhp: carDataFromAPI.powerBhp || 0,
          torqueNm: carDataFromAPI.torqueNm || 0,
          seatingCapacity: carDataFromAPI.seatingCapacity || 5,
          doors: carDataFromAPI.doors || 4,
          mileage: carDataFromAPI.mileage || 0,
          fuelTankCapacity: carDataFromAPI.fuelTankCapacity || 0,

          // Ownership & Condition
          kmDriven: carDataFromAPI.kmDriven || 0,
          owners: carDataFromAPI.owners || 1,
          ownershipType: carDataFromAPI.ownershipType || 'Individual',
          condition: carDataFromAPI.condition || 'Good',
          accidentHistory: carDataFromAPI.accidentHistory || false,
          serviceHistory: carDataFromAPI.serviceHistory || false,
          insuranceType: carDataFromAPI.insuranceType || 'None',
          insuranceValidity: carDataFromAPI.insuranceValidity || '',

          // Registration / Legal
          registrationNumber: carDataFromAPI.registrationNumber || '',
          registrationState: carDataFromAPI.registrationState || '',
          rto: carDataFromAPI.rto || '',
          pucValidTill: carDataFromAPI.pucValidTill || '',
          loanOnCar: carDataFromAPI.loanOnCar || false,
          hypothecation: carDataFromAPI.hypothecation || '',

          // Location
          city: carDataFromAPI.city || '',
          state: carDataFromAPI.state || '',
          pinCode: carDataFromAPI.pinCode || '',
          address: carDataFromAPI.address || '',

          // Pricing
          usdprice: carDataFromAPI.usdprice || 0,
          sspprice: carDataFromAPI.sspprice || 0,
          negotiable: carDataFromAPI.negotiable || false,
          expectedPrice: carDataFromAPI.expectedPrice || 0,
          marketValue: carDataFromAPI.marketValue || 0,

          // Status
          status: carDataFromAPI.status || 'Available',
          listingType: carDataFromAPI.listingType || 'Sell',
          featured: carDataFromAPI.featured || false,

          // User References
          seller: carDataFromAPI.seller || '',
          buyer: carDataFromAPI.buyer || null,
          isDealer: carDataFromAPI.isDealer || false
        };

        console.log('Processed data for form:', processedData); // Debug log
        setCarData(processedData);
      } catch (err) {
        setError(`Failed to load car data: ${err.message}`);
        console.error('Error fetching car:', err);
      } finally {
        setFetchLoading(false);
      }
    };

    if (carId) {
      fetchCarData();
    } else {
      setError('Car ID is missing from URL');
      setFetchLoading(false);
    }
  }, [carId, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCarData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleArrayChange = (field, index, value) => {
    setCarData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item))
    }));
  };

  const addArrayField = (field) => {
    setCarData((prev) => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayField = (field, index) => {
    setCarData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Basic validation for required fields
    if (
      !carData.title ||
      !carData.make ||
      !carData.model ||
      !carData.kmDriven ||
      !carData.city ||
      !carData.state ||
      !carData.usdprice ||
      !carData.sspprice ||
      !carData.seller
    ) {
      setError('Please fill all required fields');
      setLoading(false);
      return;
    }

    const token = Cookies.get('token');
    if (!token) {
      navigate('/auth/signin-1', { replace: true });
      return;
    }

    try {
      // Prepare data for API with proper type conversion
      const submitData = {
        ...carData,
        // Convert numbers
        year: parseInt(carData.year),
        registrationYear: parseInt(carData.registrationYear),
        engineCC: parseInt(carData.engineCC) || 0,
        powerBhp: parseInt(carData.powerBhp) || 0,
        torqueNm: parseInt(carData.torqueNm) || 0,
        seatingCapacity: parseInt(carData.seatingCapacity) || 5,
        doors: parseInt(carData.doors) || 4,
        mileage: parseFloat(carData.mileage) || 0,
        fuelTankCapacity: parseInt(carData.fuelTankCapacity) || 0,
        kmDriven: parseInt(carData.kmDriven) || 0,
        owners: parseInt(carData.owners) || 1,
        usdprice: parseFloat(carData.usdprice) || 0,
        sspprice: parseFloat(carData.sspprice) || 0,
        expectedPrice: parseFloat(carData.expectedPrice) || 0,
        marketValue: parseFloat(carData.marketValue) || 0,

        // Filter arrays
        images: carData.images.filter((img) => img.trim() !== ''),
        videos: carData.videos.filter((vid) => vid.trim() !== ''),

        // Handle null values
        buyer: carData.buyer || null,
        hypothecation: carData.hypothecation || null,

        // Convert empty strings to null for optional fields
        registrationNumber: carData.registrationNumber || undefined,
        registrationState: carData.registrationState || undefined,
        rto: carData.rto || undefined,
        pinCode: carData.pinCode || undefined,
        address: carData.address || undefined,
        variant: carData.variant || undefined,
        color: carData.color || undefined,
        description: carData.description || undefined
      };

      // Remove undefined values
      Object.keys(submitData).forEach((key) => {
        if (submitData[key] === undefined) {
          delete submitData[key];
        }
      });

      console.log('Updating car data:', submitData);

      const response = await fetch(`https://ejjar-motors.onrender.com/api/car/${carId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      if (response.status === 401) {
        Cookies.remove('token');
        navigate('/auth/signin-1', { replace: true });
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setSuccess('Car updated successfully!');
        // Redirect after success
        setTimeout(() => {
          navigate('/app/allcar/analytics');
        }, 2000);
      } else {
        setError(data.message || 'Failed to update car');
        console.error('API Error:', data);
      }
    } catch (err) {
      setError('Something went wrong. Try again!');
      console.error('Network Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <Container className="my-4">
        <Row className="justify-content-center">
          <Col lg={12}>
            <Card>
              <Card.Body className="text-center">
                <Spinner animation="border" role="status" className="me-2" />
                Loading car data...
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <Row className="justify-content-center">
        <Col lg={12}>
          <Card>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                {/* Basic Information */}
                <h5 className="mb-3 border-bottom pb-2">Edit Car</h5>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Title *</Form.Label>
                      <Form.Control
                        type="text"
                        name="title"
                        value={carData.title}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., Honda City 2018 VX"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Make *</Form.Label>
                      <Form.Control
                        type="text"
                        name="make"
                        value={carData.make}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., Honda"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Model *</Form.Label>
                      <Form.Control
                        type="text"
                        name="model"
                        value={carData.model}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., City"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Variant</Form.Label>
                      <Form.Control
                        type="text"
                        name="variant"
                        value={carData.variant}
                        onChange={handleInputChange}
                        placeholder="e.g., VX"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Year *</Form.Label>
                      <Form.Control
                        type="number"
                        name="year"
                        value={carData.year}
                        onChange={handleInputChange}
                        required
                        min="1900"
                        max={new Date().getFullYear() + 1}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={carData.description}
                    onChange={handleInputChange}
                    placeholder="Car description..."
                  />
                </Form.Group>

                {/* Images & Videos */}
                <h5 className="mb-3 border-bottom pb-2">Media</h5>
                <Row>
                  <Col md={6}>
                    <Form.Label>Image URLs</Form.Label>
                    {carData.images.map((image, index) => (
                      <div key={index} className="d-flex mb-2">
                        <Form.Control
                          type="url"
                          value={image}
                          onChange={(e) => handleArrayChange('images', index, e.target.value)}
                          placeholder={`Image URL ${index + 1}`}
                        />
                        {carData.images.length > 1 && (
                          <Button variant="outline-danger" size="sm" className="ms-2" onClick={() => removeArrayField('images', index)}>
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline-primary" size="sm" onClick={() => addArrayField('images')}>
                      Add Image URL
                    </Button>
                  </Col>
                  <Col md={6}>
                    <Form.Label>Video URLs</Form.Label>
                    {carData.videos.map((video, index) => (
                      <div key={index} className="d-flex mb-2">
                        <Form.Control
                          type="url"
                          value={video}
                          onChange={(e) => handleArrayChange('videos', index, e.target.value)}
                          placeholder={`Video URL ${index + 1}`}
                        />
                        {carData.videos.length > 1 && (
                          <Button variant="outline-danger" size="sm" className="ms-2" onClick={() => removeArrayField('videos', index)}>
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline-primary" size="sm" onClick={() => addArrayField('videos')}>
                      Add Video URL
                    </Button>
                  </Col>
                </Row>

                {/* Specifications */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Specifications</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Fuel Type</Form.Label>
                      <Form.Select name="fuelType" value={carData.fuelType} onChange={handleInputChange}>
                        {ENUM_VALUES.fuelType.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Transmission</Form.Label>
                      <Form.Select name="transmission" value={carData.transmission} onChange={handleInputChange}>
                        {ENUM_VALUES.transmission.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Body Type</Form.Label>
                      <Form.Select name="bodyType" value={carData.bodyType} onChange={handleInputChange}>
                        {ENUM_VALUES.bodyType.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Color</Form.Label>
                      <Form.Control type="text" name="color" value={carData.color} onChange={handleInputChange} placeholder="e.g., White" />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Engine CC</Form.Label>
                      <Form.Control
                        type="number"
                        name="engineCC"
                        value={carData.engineCC}
                        onChange={handleInputChange}
                        min="0"
                        placeholder="e.g., 1498"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Power (BHP)</Form.Label>
                      <Form.Control
                        type="number"
                        name="powerBhp"
                        value={carData.powerBhp}
                        onChange={handleInputChange}
                        min="0"
                        step="0.1"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Torque (Nm)</Form.Label>
                      <Form.Control type="number" name="torqueNm" value={carData.torqueNm} onChange={handleInputChange} min="0" />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Seating Capacity</Form.Label>
                      <Form.Control
                        type="number"
                        name="seatingCapacity"
                        value={carData.seatingCapacity}
                        onChange={handleInputChange}
                        min="1"
                        max="20"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Doors</Form.Label>
                      <Form.Control type="number" name="doors" value={carData.doors} onChange={handleInputChange} min="2" max="6" />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Mileage (kmpl)</Form.Label>
                      <Form.Control type="number" name="mileage" value={carData.mileage} onChange={handleInputChange} min="0" step="0.1" />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Fuel Tank Capacity (L)</Form.Label>
                      <Form.Control
                        type="number"
                        name="fuelTankCapacity"
                        value={carData.fuelTankCapacity}
                        onChange={handleInputChange}
                        min="0"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Registration Year</Form.Label>
                      <Form.Control
                        type="number"
                        name="registrationYear"
                        value={carData.registrationYear}
                        onChange={handleInputChange}
                        min="1900"
                        max={new Date().getFullYear()}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Vehicle Details */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Vehicle Details</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>KM Driven *</Form.Label>
                      <Form.Control
                        type="number"
                        name="kmDriven"
                        value={carData.kmDriven}
                        onChange={handleInputChange}
                        required
                        min="0"
                        placeholder="e.g., 45000"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Number of Owners</Form.Label>
                      <Form.Control type="number" name="owners" value={carData.owners} onChange={handleInputChange} min="1" max="10" />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Ownership Type</Form.Label>
                      <Form.Select name="ownershipType" value={carData.ownershipType} onChange={handleInputChange}>
                        {ENUM_VALUES.ownershipType.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Condition</Form.Label>
                      <Form.Select name="condition" value={carData.condition} onChange={handleInputChange}>
                        {ENUM_VALUES.condition.map((cond) => (
                          <option key={cond} value={cond}>
                            {cond}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        name="accidentHistory"
                        label="Accident History"
                        checked={carData.accidentHistory}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        name="serviceHistory"
                        label="Service History Available"
                        checked={carData.serviceHistory}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Registration & Insurance */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Registration & Insurance</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Registration Number</Form.Label>
                      <Form.Control
                        type="text"
                        name="registrationNumber"
                        value={carData.registrationNumber}
                        onChange={handleInputChange}
                        placeholder="e.g., DL10AB1234"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Registration State</Form.Label>
                      <Form.Control
                        type="text"
                        name="registrationState"
                        value={carData.registrationState}
                        onChange={handleInputChange}
                        placeholder="e.g., DL"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>RTO</Form.Label>
                      <Form.Control
                        type="text"
                        name="rto"
                        value={carData.rto}
                        onChange={handleInputChange}
                        placeholder="e.g., Delhi South RTO"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Insurance Type</Form.Label>
                      <Form.Select name="insuranceType" value={carData.insuranceType} onChange={handleInputChange}>
                        {ENUM_VALUES.insuranceType.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Insurance Validity</Form.Label>
                      <Form.Control type="date" name="insuranceValidity" value={carData.insuranceValidity} onChange={handleInputChange} />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>PUC Valid Till</Form.Label>
                      <Form.Control type="date" name="pucValidTill" value={carData.pucValidTill} onChange={handleInputChange} />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        name="loanOnCar"
                        label="Loan on Car"
                        checked={carData.loanOnCar}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Hypothecation (Bank Name)</Form.Label>
                      <Form.Control
                        type="text"
                        name="hypothecation"
                        value={carData.hypothecation}
                        onChange={handleInputChange}
                        placeholder="Bank name if loan exists"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Location */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Location *</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>City *</Form.Label>
                      <Form.Control
                        type="text"
                        name="city"
                        value={carData.city}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., New Delhi"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>State *</Form.Label>
                      <Form.Control
                        type="text"
                        name="state"
                        value={carData.state}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g., Delhi"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>PIN Code</Form.Label>
                      <Form.Control
                        type="text"
                        name="pinCode"
                        value={carData.pinCode}
                        onChange={handleInputChange}
                        placeholder="e.g., 110019"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="address"
                    value={carData.address}
                    onChange={handleInputChange}
                    placeholder="Full address"
                  />
                </Form.Group>

                {/* Pricing */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Pricing *</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>USD Price ($) *</Form.Label>
                      <Form.Control
                        type="number"
                        name="usdprice"
                        value={carData.usdprice}
                        onChange={handleInputChange}
                        required
                        min="0"
                        step="1"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>SSP Price *</Form.Label>
                      <Form.Control
                        type="number"
                        name="sspprice"
                        value={carData.sspprice}
                        onChange={handleInputChange}
                        required
                        min="0"
                        step="1"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Expected Price</Form.Label>
                      <Form.Control
                        type="number"
                        name="expectedPrice"
                        value={carData.expectedPrice}
                        onChange={handleInputChange}
                        min="0"
                        step="1"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Market Value</Form.Label>
                      <Form.Control
                        type="number"
                        name="marketValue"
                        value={carData.marketValue}
                        onChange={handleInputChange}
                        min="0"
                        step="1"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        name="negotiable"
                        label="Price Negotiable"
                        checked={carData.negotiable}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Listing Details */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Listing Details</h5>
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select name="status" value={carData.status} onChange={handleInputChange}>
                        {ENUM_VALUES.status.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Listing Type</Form.Label>
                      <Form.Select name="listingType" value={carData.listingType} onChange={handleInputChange}>
                        {ENUM_VALUES.listingType.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        name="featured"
                        label="Featured Listing"
                        checked={carData.featured}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Seller Information */}
                <h5 className="mb-3 mt-4 border-bottom pb-2">Seller Information *</h5>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Seller ID *</Form.Label>
                      <Form.Control
                        type="text"
                        name="seller"
                        value={carData.seller}
                        onChange={handleInputChange}
                        required
                        placeholder="Seller ID (e.g., 64fc1f9d9c4d2a001fbbabcd)"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        name="isDealer"
                        label="Is Dealer"
                        checked={carData.isDealer}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-flex gap-2 justify-content-end mt-4">
                  <Button variant="secondary" onClick={() => navigate(-1)} disabled={loading}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={loading} size="lg">
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Updating Car...
                      </>
                    ) : (
                      'Update Car'
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EditCar;
