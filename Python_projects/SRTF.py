job_count = 5
jobs = []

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

current_time = 0
completed_jobs = 0
gantt_chart = []

while completed_jobs < job_count:
    shortest_job_index = -1

    for i in range(job_count):
        if (jobs[i]["arrival_time"] <= current_time
                and jobs[i]["remaining_burst_time"] > 0):

            if (shortest_job_index == -1 or
                    jobs[i]["remaining_burst_time"] <
                    jobs[shortest_job_index]["remaining_burst_time"] or
                    (jobs[i]["remaining_burst_time"] ==
                     jobs[shortest_job_index]["remaining_burst_time"] and
                     jobs[i]["arrival_time"] <
                     jobs[shortest_job_index]["arrival_time"])):

                shortest_job_index = i

    if shortest_job_index == -1:
        current_time += 1
        continue

    current_job = jobs[shortest_job_index]

    new_job_arrived = False

    for job in jobs:
        if job["arrival_time"] == current_time:
            new_job_arrived = True
            break

    if (len(gantt_chart) > 0 and
            gantt_chart[-1]["job_id"] == current_job["job_id"] and
            new_job_arrived == False):

        gantt_chart[-1]["end_time"] = current_time + 1

    else:
        gantt_chart.append({
            "job_id": current_job["job_id"],
            "start_time": current_time,
            "end_time": current_time + 1
        })

    current_job["remaining_burst_time"] -= 1
    current_time += 1

    if current_job["remaining_burst_time"] == 0:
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