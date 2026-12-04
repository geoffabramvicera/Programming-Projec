job_count = 5
jobs = []

time_quantum = int(input("Enter Quantum Time: "))

while time_quantum <= 0:
    print("Quantum Time must be greater than 0.")
    time_quantum = int(input("Enter Quantum Time: "))

for i in range(job_count):
    print("\nJob", chr(65 + i))
    arrival_time = int(input("Enter Arrival Time: "))
    burst_time = int(input("Enter Burst Time: "))

    jobs.append({
        "job_id": chr(65 + i),
        "arrival_time": arrival_time,
        "burst_time": burst_time,
        "remaining_burst_time": burst_time,
        "completion_time": 0
    })

arrival_order = sorted(range(job_count), key=lambda i: jobs[i]["arrival_time"])

current_time = 0
completed_jobs = 0
next_job_index = 0
ready_queue = []
gantt_chart = []

while completed_jobs < job_count:

    while (next_job_index < job_count and
            jobs[arrival_order[next_job_index]]["arrival_time"] <= current_time):

        ready_queue.append(arrival_order[next_job_index])
        next_job_index += 1

    if len(ready_queue) == 0:
        current_time = jobs[arrival_order[next_job_index]]["arrival_time"]
        continue

    current_job_index = ready_queue.pop(0)
    current_job = jobs[current_job_index]

    start_time = current_time
    execution_time = min(time_quantum, current_job["remaining_burst_time"])

    current_job["remaining_burst_time"] -= execution_time
    current_time += execution_time

    gantt_chart.append({
        "job_id": current_job["job_id"],
        "start_time": start_time,
        "end_time": current_time
    })

    while (next_job_index < job_count and
            jobs[arrival_order[next_job_index]]["arrival_time"] <= current_time):

        ready_queue.append(arrival_order[next_job_index])
        next_job_index += 1

    if current_job["remaining_burst_time"] > 0:
        ready_queue.append(current_job_index)
    else:
        current_job["completion_time"] = current_time
        completed_jobs += 1

total_turnaround_time = 0
total_waiting_time = 0

print("\nJOB TABLE")
print("Job\tAT\tBT\tCT\tTAT\tWT")

for job in jobs:
    turnaround_time = job["completion_time"] - job["arrival_time"]
    waiting_time = turnaround_time - job["burst_time"]

    total_turnaround_time += turnaround_time
    total_waiting_time += waiting_time

    print(
        job["job_id"], "\t",
        job["arrival_time"], "\t",
        job["burst_time"], "\t",
        job["completion_time"], "\t",
        turnaround_time, "\t",
        waiting_time
    )

average_turnaround_time = total_turnaround_time / job_count
average_waiting_time = total_waiting_time / job_count

print("\nAverage Turnaround Time:", round(average_turnaround_time, 2))
print("Average Waiting Time:", round(average_waiting_time, 2))

print("\nGANTT CHART")

for job in gantt_chart:
    print(
        "|", job["job_id"],
        job["start_time"], "-", job["end_time"],
        end=" "
    )

print("|")