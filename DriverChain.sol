// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DriverChain {
    enum Status { Requested, Accepted, Funded, Arrived, Finished }

    struct Driver {
        address wallet;
        string name;
        string countryId; // Ditambahkan agar sinkron dengan UI
        string plateNumber;
        string vehicleType;
        uint256 fare; // Dalam Wei
        bool isRegistered;
    }

    struct Passenger {
        address wallet;
        string name;
        string countryId;
        string phoneNumber;
        string email;
        bool isRegistered;
    }

    struct Ride {
        uint256 id;
        address payable passenger;
        address payable driver;
        string pickup;
        string destination;
        uint256 price;
        Status status;
    }

    mapping(address => Driver) public drivers;
    mapping(address => Passenger) public passengers;
    mapping(uint256 => Ride) public rides;
    uint256 public rideCount;

    // EVENT untuk log transaksi di Etherscan
    event DriverRegistered(address indexed driver, string name);
    event PassengerRegistered(address indexed passenger, string name);
    event RideAction(uint256 indexed rideId, Status status);

    // 1. REGISTRASI DRIVER 
    function registerDriver(
        string memory _name,
        string memory _countryId,
        string memory _plate,
        string memory _vehicle,
        uint256 _fare
    ) public {
        require(!drivers[msg.sender].isRegistered, "Already registered as driver");
        require(!passengers[msg.sender].isRegistered, "Cannot be driver and passenger");

        drivers[msg.sender] = Driver(msg.sender, _name, _countryId, _plate, _vehicle, _fare, true);
        emit DriverRegistered(msg.sender, _name);
    }

    // 2. REGISTRASI PASSENGER
    function registerPassenger(
        string memory _name,
        string memory _countryId,
        string memory _phone,
        string memory _email
    ) public {
        require(!passengers[msg.sender].isRegistered, "Already registered as passenger");
        require(!drivers[msg.sender].isRegistered, "Cannot be driver and passenger");

        passengers[msg.sender] = Passenger(msg.sender, _name, _countryId, _phone, _email, true);
        emit PassengerRegistered(msg.sender, _name);
    }

    // 3. LOGIKA RIDE & ESCROW
    
    // Passenger request ride dan langsung mengunci dana (Escrow)
    // Fund dikirim kedalam smart contract dan di hold 
    function requestRide(string memory _pickup, string memory _dest) public payable {
        require(passengers[msg.sender].isRegistered, "Not a registered passenger");
        require(msg.value > 0, "Fare payment required for escrow");

        rideCount++;
        rides[rideCount] = Ride(rideCount, payable(msg.sender), payable(address(0)), _pickup, _dest, 
        msg.value, Status.Requested);
        emit RideAction(rideCount, Status.Requested);
    }

    //Driver accept request ride
    function acceptRide(uint256 _rideId) public {
        require(drivers[msg.sender].isRegistered, "Not a driver");
        require(rides[_rideId].status == Status.Requested, "Ride not available");

        rides[_rideId].driver = payable(msg.sender);
        rides[_rideId].status = Status.Accepted;
        emit RideAction(_rideId, Status.Accepted);
    }

    // Passenger mengonfirmasi dana 
    function fundRide(uint256 _rideId) public payable {
        require(rides[_rideId].status == Status.Accepted, "Ride not accepted yet");
        rides[_rideId].status = Status.Funded;
        emit RideAction(_rideId, Status.Funded);
    }

    // Driver Complete Ride
    function completeRide(uint256 _rideId) public {
        require(msg.sender == rides[_rideId].driver, "Only assigned driver");
        rides[_rideId].status = Status.Arrived;
        emit RideAction(_rideId, Status.Arrived);
    }

    // Passenger Confirm Arrival, Fund transffered to driver
    function confirmArrival(uint256 _rideId) public {
        Ride storage ride = rides[_rideId];
        require(msg.sender == ride.passenger, "Only passenger can release funds");
        require(ride.status == Status.Arrived, "Journey not marked as arrived");

        ride.status = Status.Finished;
        uint256 amount = ride.price;
        
        (bool success, ) = ride.driver.call{value: amount}("");
        require(success, "Payment transfer failed");
        
        emit RideAction(_rideId, Status.Finished);
    }

    // Passenger cancel ride (sebelum mulai perjalanan)
    function cancelRide(uint256 _rideId) public {
    Ride storage ride = rides[_rideId];
    
    // 1. Validasi: Hanya penumpang yang memesan yang bisa cancel
    require(msg.sender == ride.passenger, "Hanya penumpang yang bisa membatalkan");
    
    // 2. Validasi Status: Hanya bisa cancel jika belum mulai jalan (Status 0 atau 1)
    require(uint(ride.status) < 2, "Perjalanan sudah didanai/berjalan, tidak bisa cancel");

    // 3. Proses Pengembalian Dana (Refund)
    uint256 amountToRefund = ride.price;
    ride.status = Status.Finished; // Tandai selesai agar tidak bisa diproses lagi
    
    (bool success, ) = ride.passenger.call{value: amountToRefund}("");
    require(success, "Gagal mengembalikan dana");

    emit RideAction(_rideId, Status.Finished);
}
}